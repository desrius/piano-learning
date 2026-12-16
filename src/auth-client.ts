import { createAuthClient, type ImantasUser } from "@desrius/auth-client";

const AUTH_URL = import.meta.env.DEV
  ? "http://localhost:8788"
  : "https://auth.imantas.de";

export const authClient = createAuthClient(AUTH_URL);

export function redirectToLogin() {
  window.location.assign(authClient.loginUrl());
}

export async function signOut() {
  await authClient.signOut();
  redirectToLogin();
}

export async function requireSession() {
  return authClient.session();
}

export type AuthUser = ImantasUser;
