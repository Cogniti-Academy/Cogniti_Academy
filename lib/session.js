/*
 * Cogniti Academy — capa de sesión (SCRUM-12)
 *
 * Login por credenciales: conectado a un backend real (Express + bcrypt + JWT).
 * Login OAuth (Google/GitHub): NextAuth.js con providers reales.
 */

const SESSION_KEY = "cogniti_session";
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export function getSession() {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(SESSION_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function setSession(user, provider, token) {
  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({
      ...user,
      provider: provider || "credenciales",
      token: token || null,
      loginAt: new Date().toISOString(),
    })
  );
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

export function getToken() {
  const session = getSession();
  return session?.token || null;
}

export async function getOrCreateOAuthToken(email, name) {
  const session = getSession();
  if (session?.token) return session.token;
  const res = await fetch(`${API_URL}/api/auth/oauth-token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, name }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  setSession({ email, name }, "oauth", data.token);
  return data.token;
}

export async function loginWithCredentials(email, password) {
  let res;
  try {
    res = await fetch(`${API_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
  } catch {
    throw new Error("No se pudo conectar con el servidor de autenticación. ¿Está corriendo el backend (server/)?");
  }

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Credenciales inválidas.");
  return { user: data.user, token: data.token };
}
