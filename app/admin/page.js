"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSession, getToken } from "@/lib/session";
import Sidebar from "@/app/components/Sidebar";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const THUMBS = ["grad-1", "grad-2", "grad-3"];

const emptyForm = { title: "", description: "", instructor: "", thumb: "grad-1", lessons: [] };
const emptyLesson = { title: "", youtubeUrl: "", content: "" };

export default function AdminPage() {
  const router = useRouter();
  const [session] = useState(() => getSession());
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [lesson, setLesson] = useState(emptyLesson);
  const [banner, setBanner] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingCourses, setLoadingCourses] = useState(true);

  useEffect(() => {
    if (!session) { router.replace("/"); return; }
    fetchCourses();
  }, []);

  async function fetchCourses() {
    setLoadingCourses(true);
    const res = await fetch(`${API_URL}/api/courses`);
    const data = await res.json();
    setCourses(Array.isArray(data) ? data : []);
    setLoadingCourses(false);
  }

  function addLesson() {
    if (!lesson.title || !lesson.youtubeUrl) return;
    setForm((f) => ({ ...f, lessons: [...f.lessons, { ...lesson }] }));
    setLesson(emptyLesson);
  }

  function removeLesson(i) {
    setForm((f) => ({ ...f, lessons: f.lessons.filter((_, idx) => idx !== i) }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setBanner(null);
    setLoading(true);
    const token = getToken();
    const url = editingId ? `${API_URL}/api/courses/${editingId}` : `${API_URL}/api/courses`;
    const method = editingId ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al guardar.");
      setBanner({ type: "success", message: editingId ? "Curso actualizado." : "Curso creado." });
      setForm(emptyForm);
      setEditingId(null);
      fetchCourses();
    } catch (err) {
      setBanner({ type: "error", message: err.message });
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm("¿Eliminar este curso?")) return;
    const token = getToken();
    await fetch(`${API_URL}/api/courses/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchCourses();
  }

  async function handleEdit(course) {
    const token = getToken();
    const res = await fetch(`${API_URL}/api/courses/${course._id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const full = await res.json();
    setEditingId(course._id);
    setForm({ title: full.title, description: full.description, instructor: full.instructor, thumb: full.thumb, lessons: full.lessons || [] });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-col">
        <main className="content">
          <div style={{ maxWidth: 800 }}>
            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-md)", padding: 28, marginBottom: 40 }}>
              <h2 style={{ margin: "0 0 20px", fontSize: 18 }}>{editingId ? "Editar curso" : "Crear nuevo curso"}</h2>

              {banner && <div className={`banner show ${banner.type}`} style={{ marginBottom: 16 }}>{banner.message}</div>}

              <form onSubmit={handleSubmit}>
                <div className="field">
                  <label>Título</label>
                  <div className="input-wrap">
                    <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Ej: Fundamentos de JavaScript" required />
                  </div>
                </div>
                <div className="field">
                  <label>Descripción</label>
                  <div className="input-wrap">
                    <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Descripción del curso" required />
                  </div>
                </div>
                <div className="field">
                  <label>Instructor</label>
                  <div className="input-wrap">
                    <input value={form.instructor} onChange={(e) => setForm({ ...form, instructor: e.target.value })} placeholder="Nombre del instructor" required />
                  </div>
                </div>
                <div className="field">
                  <label>Color de portada</label>
                  <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
                    {THUMBS.map((t) => (
                      <div key={t} onClick={() => setForm({ ...form, thumb: t })}
                        className={`course-thumb ${t}`}
                        style={{ width: 60, height: 40, borderRadius: 8, cursor: "pointer", border: form.thumb === t ? "2px solid var(--accent-strong)" : "2px solid transparent" }} />
                    ))}
                  </div>
                </div>

                <div style={{ borderTop: "1px solid var(--border-subtle)", margin: "20px 0", paddingTop: 20 }}>
                  <h3 style={{ margin: "0 0 14px", fontSize: 15 }}>Lecciones</h3>
                  {form.lessons.map((l, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "var(--bg-input)", borderRadius: 8, padding: "10px 14px", marginBottom: 8 }}>
                      <span style={{ fontSize: 13 }}>{i + 1}. {l.title}</span>
                      <button type="button" onClick={() => removeLesson(i)} style={{ background: "none", border: "none", color: "var(--danger)", cursor: "pointer", fontSize: 13 }}>Eliminar</button>
                    </div>
                  ))}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 10 }}>
                    <div className="field" style={{ margin: 0 }}>
                      <label>Título de la lección</label>
                      <div className="input-wrap">
                        <input value={lesson.title} onChange={(e) => setLesson({ ...lesson, title: e.target.value })} placeholder="Ej: Introducción a variables" />
                      </div>
                    </div>
                    <div className="field" style={{ margin: 0 }}>
                      <label>URL de YouTube</label>
                      <div className="input-wrap">
                        <input value={lesson.youtubeUrl} onChange={(e) => setLesson({ ...lesson, youtubeUrl: e.target.value })} placeholder="https://youtube.com/watch?v=..." />
                      </div>
                    </div>
                  </div>
                  <div className="field" style={{ marginTop: 10 }}>
                    <label>Texto / descripción de la lección</label>
                    <div className="input-wrap">
                      <input value={lesson.content} onChange={(e) => setLesson({ ...lesson, content: e.target.value })} placeholder="Contenido o notas de la lección" />
                    </div>
                  </div>
                  <button type="button" onClick={addLesson} style={{ background: "var(--accent-soft)", color: "var(--accent-strong)", border: "1px solid var(--accent)", borderRadius: 8, padding: "8px 16px", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
                    + Agregar lección
                  </button>
                </div>

                <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
                  <button type="submit" className={`btn-primary ${loading ? "is-loading" : ""}`} disabled={loading} style={{ flex: 1 }}>
                    <span className="spinner"></span>
                    <span className="btn-label">{editingId ? "Guardar cambios" : "Crear curso"}</span>
                  </button>
                  {editingId && (
                    <button type="button" onClick={() => { setForm(emptyForm); setEditingId(null); }}
                      style={{ padding: "12px 20px", border: "1px solid var(--border-subtle)", borderRadius: 8, background: "none", color: "var(--text-secondary)", cursor: "pointer" }}>
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            </div>

            <h2 style={{ fontSize: 17, marginBottom: 16 }}>Cursos existentes ({loadingCourses ? "..." : courses.length})</h2>
            {loadingCourses ? (
              [0, 1, 2].map((i) => (
                <div key={i} style={{ height: 64, background: "var(--bg-card)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", marginBottom: 10, opacity: 0.5, animation: "pulse 1.4s ease-in-out infinite" }} />
              ))
            ) : courses.length === 0 ? (
              <p style={{ color: "var(--text-muted)" }}>No hay cursos aún.</p>
            ) : null}
            {!loadingCourses && courses.map((c) => (
              <div key={c._id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "var(--bg-card)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)", padding: "14px 18px", marginBottom: 10 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{c.title}</div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{c.instructor} · {c.lessonCount ?? c.lessons?.length ?? 0} lecciones</div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => handleEdit(c)} style={{ background: "var(--accent-soft)", color: "var(--accent-strong)", border: "none", borderRadius: 7, padding: "7px 14px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Editar</button>
                  <button onClick={() => handleDelete(c._id)} style={{ background: "var(--danger-soft)", color: "var(--danger)", border: "none", borderRadius: 7, padding: "7px 14px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Eliminar</button>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
