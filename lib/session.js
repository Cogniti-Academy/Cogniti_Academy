/*
 * Cogniti Academy — capa de sesión (SCRUM-12)
 *
 * Login por credenciales: conectado a un backend real (Express + bcrypt +
 * JWT, ver /server). MongoDB Atlas se sustituye por un archivo JSON local
 * hasta que el equipo provisione un cluster real.
 *
 * Login OAuth (Google/GitHub): sigue SIMULADO — requiere registrar apps
 * reales en Google Cloud / GitHub Developer Settings, algo que solo el
 * equipo puede hacer con sus propias cuentas.
 */

const SESSION_KEY = "cogniti_session";
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export const DEMO_USER = {
  email: "demo@cogniti.academy",
  password: "demo1234",
  name: "Estudiante Demo",
};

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
