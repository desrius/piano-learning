import { useEffect, useState, type ReactNode } from "react";
import { redirectToLogin, requireSession, type AuthUser } from "./auth-client";

export function AuthGate({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    void requireSession()
      .then((session) => {
        if (!active) return;
        if (!session?.user) {
          redirectToLogin();
          return;
        }
        setError(false);
        setUser(session.user);
        setChecked(true);
      })
      .catch(() => {
        if (active) {
          setError(true);
          setChecked(true);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return (
      <main className="platform-loading">
        <span>Das IMANTAS-Konto konnte nicht geprüft werden.</span>
        <button type="button" onClick={() => window.location.reload()}>Erneut versuchen</button>
      </main>
    );
  }

  if (!checked || !user) {
    return <main className="platform-loading">IMANTAS-Konto wird geprüft…</main>;
  }

  return children;
}
