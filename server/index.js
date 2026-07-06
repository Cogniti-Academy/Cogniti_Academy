/*
 * Cogniti Academy — API de autenticación (SCRUM-12)
 *
 * Reemplaza el mockLogin() simulado del frontend por un backend real:
 * Express + bcrypt (hash de contraseña) + JWT (sesión firmada).
 *
 * MongoDB Atlas (declarado en el stack) requiere un cluster y credenciales
 * que este equipo aún no ha provisionado. Mientras tanto, los usuarios se
 * leen de data/users.json — un placeholder documentado, no un secreto.
 */

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || "cogniti-academy-dev-secret-sprint1";
const USERS_PATH = path.join(__dirname, "data", "users.json");

function loadUsers() {
  return JSON.parse(fs.readFileSync(USERS_PATH, "utf-8"));
}

const app = express();
app.use(cors());
app.use(express.json());

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ error: "Correo y contraseña son requeridos." });
  }

  const user = loadUsers().find((u) => u.email.toLowerCase() === String(email).toLowerCase());
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ error: "Credenciales inválidas." });
  }

  const token = jwt.sign({ email: user.email, name: user.name }, JWT_SECRET, { expiresIn: "2h" });
  res.json({ token, user: { email: user.email, name: user.name } });
});

app.get("/api/auth/me", (req, res) => {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) return res.status(401).json({ error: "Token no provisto." });

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    res.json({ user: { email: payload.email, name: payload.name } });
  } catch {
    res.status(401).json({ error: "Token inválido o expirado." });
  }
});

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.listen(PORT, () => {
  console.log(`Cogniti Academy API escuchando en http://localhost:${PORT}`);
});
