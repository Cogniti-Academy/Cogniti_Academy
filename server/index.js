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

app.post("/api/auth/register", async (req, res) => {
  const { name, email, password } = req.body || {};

  if (!name || !email || !password) {
    return res.status(400).json({ error: "Nombre, correo y contraseña son requeridos." });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: "La contraseña debe tener al menos 6 caracteres." });
  }

  try {
    const db = await getDB();
    const exists = await db.collection("users").findOne({ email: email.toLowerCase() });
    if (exists) return res.status(409).json({ error: "Ya existe una cuenta con ese correo." });

    const passwordHash = bcrypt.hashSync(password, 10);
    await db.collection("users").insertOne({ name, email: email.toLowerCase(), passwordHash });

    const token = jwt.sign({ email: email.toLowerCase(), name, role: "student" }, JWT_SECRET, { expiresIn: "7d" });
    res.status(201).json({ token, user: { email: email.toLowerCase(), name, role: "student" } });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ error: "Error interno del servidor." });
  }
});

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

    const token = jwt.sign({ email: user.email, name: user.name, role: user.role || "student" }, JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, user: { email: user.email, name: user.name, role: user.role || "student" } });
  } catch (err) {
    res.status(500).json({ error: "Error interno del servidor." });
  }
});

// Genera un JWT para usuarios OAuth (Google/GitHub) que no tienen token propio
app.post("/api/auth/oauth-token", async (req, res) => {
  const { email, name } = req.body || {};
  if (!email) return res.status(400).json({ error: "Email requerido." });
  try {
    const db = await getDB();
    let user = await db.collection("users").findOne({ email: email.toLowerCase() });
    if (!user) {
      await db.collection("users").insertOne({ name: name || email, email: email.toLowerCase(), provider: "oauth", role: "student" });
      user = { email: email.toLowerCase(), name: name || email, role: "student" };
    }
    const token = jwt.sign({ email: user.email, name: user.name, role: user.role || "student" }, JWT_SECRET, { expiresIn: "7d" });
    res.json({ token });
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

// Middleware para verificar JWT
function authMiddleware(req, res, next) {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  if (!token) return res.status(401).json({ error: "Token no provisto." });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Token inválido o expirado." });
  }
}

function adminMiddleware(req, res, next) {
  if (req.user?.role !== "admin") return res.status(403).json({ error: "Acceso denegado." });
  next();
}

// --- CURSOS ---

app.get("/api/courses", async (_req, res) => {
  try {
    const db = await getDB();
    const courses = await db.collection("courses").aggregate([
      { $addFields: { lessonCount: { $size: { $ifNull: ["$lessons", []] } } } },
      { $project: { lessons: 0 } },
    ]).toArray();
    res.json(courses);
  } catch (err) {
    res.status(500).json({ error: "Error interno del servidor." });
  }
});

app.get("/api/courses/:id", authMiddleware, async (req, res) => {
  try {
    const { ObjectId } = require("mongodb");
    const db = await getDB();
    const course = await db.collection("courses").findOne({ _id: new ObjectId(req.params.id) });
    if (!course) return res.status(404).json({ error: "Curso no encontrado." });

    if (req.user.role !== "admin") {
      const enrolled = await db.collection("enrollments").findOne({ userEmail: req.user.email, courseId: req.params.id });
      if (!enrolled) return res.status(403).json({ error: "No estás inscrito en este curso." });
    }

    res.json(course);
  } catch (err) {
    res.status(500).json({ error: "Error interno del servidor." });
  }
});

app.post("/api/courses", authMiddleware, adminMiddleware, async (req, res) => {
  const { title, description, instructor, thumb, lessons } = req.body || {};
  if (!title || !description || !instructor) {
    return res.status(400).json({ error: "Título, descripción e instructor son requeridos." });
  }
  try {
    const db = await getDB();
    const result = await db.collection("courses").insertOne({
      title, description, instructor,
      thumb: thumb || "grad-1",
      lessons: lessons || [],
      lessonCount: (lessons || []).length,
      createdAt: new Date(),
    });
    res.status(201).json({ id: result.insertedId });
  } catch (err) {
    res.status(500).json({ error: "Error interno del servidor." });
  }
});

app.put("/api/courses/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { ObjectId } = require("mongodb");
    const db = await getDB();
    const { title, description, instructor, thumb, lessons } = req.body || {};
    await db.collection("courses").updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: { title, description, instructor, thumb, lessons, lessonCount: (lessons || []).length, updatedAt: new Date() } }
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Error interno del servidor." });
  }
});

app.delete("/api/courses/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { ObjectId } = require("mongodb");
    const db = await getDB();
    await db.collection("courses").deleteOne({ _id: new ObjectId(req.params.id) });
    await db.collection("enrollments").deleteMany({ courseId: req.params.id });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Error interno del servidor." });
  }
});

// --- INSCRIPCIONES ---

app.post("/api/enrollments/:courseId", authMiddleware, async (req, res) => {
  try {
    const db = await getDB();
    const exists = await db.collection("enrollments").findOne({ userEmail: req.user.email, courseId: req.params.courseId });
    if (exists) return res.status(409).json({ error: "Ya estás inscrito en este curso." });
    await db.collection("enrollments").insertOne({
      userEmail: req.user.email,
      courseId: req.params.courseId,
      enrolledAt: new Date(),
      progress: 0,
    });
    res.status(201).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Error interno del servidor." });
  }
});

app.get("/api/enrollments", authMiddleware, async (req, res) => {
  try {
    const { ObjectId } = require("mongodb");
    const db = await getDB();
    const enrollments = await db.collection("enrollments").find({ userEmail: req.user.email }).toArray();
    const courseIds = enrollments.map((e) => e.courseId);
    const courses = await db.collection("courses").find(
      { _id: { $in: courseIds.map((id) => { try { return new ObjectId(id); } catch { return null; } }).filter(Boolean) } },
      { projection: { lessons: 0 } }
    ).toArray();
    const result = courses.map((c) => ({
      ...c,
      progress: enrollments.find((e) => e.courseId === c._id.toString())?.progress || 0,
    }));
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: "Error interno del servidor." });
  }
});

app.delete("/api/enrollments/:courseId", authMiddleware, async (req, res) => {
  try {
    const db = await getDB();
    await db.collection("enrollments").deleteOne({ userEmail: req.user.email, courseId: req.params.courseId });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Error interno del servidor." });
  }
});

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.listen(PORT, () => {
  console.log(`Cogniti Academy API escuchando en http://localhost:${PORT}`);
});
