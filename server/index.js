require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { getDB } = require("./models/User");

const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || "cogniti-academy-dev-secret-sprint1";

const app = express();
app.use(cors());
app.use(express.json());

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ error: "Correo y contraseña son requeridos." });
  }

  try {
    const db = await getDB();
    const user = await db.collection("users").findOne({ email: email.toLowerCase() });

    if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
      return res.status(401).json({ error: "Credenciales inválidas." });
    }

    const token = jwt.sign({ email: user.email, name: user.name }, JWT_SECRET, { expiresIn: "2h" });
    res.json({ token, user: { email: user.email, name: user.name } });
  } catch (err) {
    res.status(500).json({ error: "Error interno del servidor." });
  }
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
