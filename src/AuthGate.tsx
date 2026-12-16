import { useEffect, useState, type ReactNode } from "react";
import { redirectToLogin, requireSession, type AuthUser } from "./auth-client";

export function AuthGate({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let active = true;
    void requireSession()
      .then((session) => {
        if (!active) return;
        if (!session?.user) {
          redirectToLogin();
          return;
        }
        setUser(session.user);
        setChecked(true);
      })
      .catch(() => {
        if (active) redirectToLogin();
      });
    return () => {
      active = false;
    };
  }, []);

  if (!checked || !user) {
    return <main className="platform-loading">IMANTAS-Konto wird geprüft…</main>;
  }

  return children;
}
