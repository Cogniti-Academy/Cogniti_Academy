"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { getSession, getToken, getOrCreateOAuthToken } from "@/lib/session";
import Sidebar from "@/app/components/Sidebar";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

function initials(name = "") {
  return name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
}

function notifySoon(e) {
  e.preventDefault();
  alert("Disponible en un próximo sprint (fuera del alcance del MVP actual).");
}

export default function DashboardPage() {
  const router = useRouter();
  const { data: nextAuthSession, status } = useSession();
  const [localSession] = useState(() => getSession());
  const session = nextAuthSession
    ? { name: nextAuthSession.user.name, email: nextAuthSession.user.email, provider: nextAuthSession.provider || "oauth" }
    : localSession;

  const [enrolled, setEnrolled] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);

  useEffect(() => {
    if (status === "loading") return;
    if (!session) { router.replace("/"); return; }
    fetchEnrolled();
  }, [status]);

  async function fetchEnrolled() {
    let token = getToken();
    if (!token && session?.email) {
      try { token = await getOrCreateOAuthToken(session.email, session.name); } catch { /* ignore */ }
    }
    if (!token) { setLoadingCourses(false); return; }
    const res = await fetch(`${API_URL}/api/enrollments`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = res.ok ? await res.json() : [];
    setEnrolled(Array.isArray(data) ? data : []);
    setLoadingCourses(false);
  }

  async function handleUnenroll(courseId, e) {
    e.stopPropagation();
    if (!confirm("¿Darte de baja de este curso?")) return;
    let token = getToken();
    if (!token && session?.email) {
      try { token = await getOrCreateOAuthToken(session.email, session.name); } catch { /* ignore */ }
    }
    await fetch(`${API_URL}/api/enrollments/${courseId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    setEnrolled((prev) => prev.filter((c) => c._id !== courseId));
  }

  if (status === "loading" || !session) return null;

  const firstName = session.name?.split(" ")[0];

  return (
    <div className="app-shell">
      <Sidebar />

      <div className="main-col">
        <header className="topbar">
          <div className="search-box">
            🔍 <input type="text" placeholder="Buscar cursos, rutas, recursos..." />
          </div>
          <div className="topbar-actions">
            <button className="icon-btn" title="Notificaciones">🔔<span className="badge-dot"></span></button>
            <button className="icon-btn" title="Configuración">⚙</button>
          </div>
        </header>

        <main className="content">
          <div className="page-head">
            <h1>Hola, {firstName} 👋</h1>
            <p>Continúa donde lo dejaste o explora algo nuevo hoy.</p>
          </div>

          <div className="quick-grid">
            <div className="quick-card" onClick={() => router.push("/courses")}>
              <div className="qico">🗂</div>
              <h3>Catálogo de Rutas</h3>
              <span>Explora rutas tecnológicas disponibles</span>
            </div>
            <div className="quick-card" onClick={notifySoon}>
              <div className="qico">🤖</div>
              <h3>Mentoría IA</h3>
              <span>Resuelve dudas de sintaxis y lógica 24/7</span>
            </div>
            <div className="quick-card" onClick={notifySoon}>
              <div className="qico">🎓</div>
              <h3>Certificaciones</h3>
              <span>Credenciales verificables on-chain</span>
            </div>
            <div className="quick-card" onClick={notifySoon}>
              <div className="qico">💻</div>
              <h3>Editor de Código</h3>
              <span>Practica mientras ves la lección</span>
            </div>
          </div>

          <div className="section-head">
            <h2>Mis cursos</h2>
            <a href="/courses" className="see-all">Ver catálogo →</a>
          </div>

          {loadingCourses ? (
            <div className="course-grid">
              {[0, 1, 2].map((i) => (
                <div key={i} style={{ height: 180, background: "var(--bg-card)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-md)", animation: "pulse 1.4s ease-in-out infinite" }} />
              ))}
            </div>
          ) : enrolled.length === 0 ? (
            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-md)", padding: "32px", textAlign: "center" }}>
              <p style={{ color: "var(--text-muted)", margin: "0 0 14px" }}>Aún no estás inscrito en ningún curso.</p>
              <button onClick={() => router.push("/courses")} style={{ background: "var(--accent-gradient)", border: "none", borderRadius: 8, padding: "10px 20px", fontWeight: 700, color: "#06121c", cursor: "pointer" }}>
                Explorar cursos
              </button>
            </div>
          ) : (
            <div className="course-grid">
              {enrolled.map((c) => (
                <div className="course-card" key={c._id} onClick={() => router.push(`/courses/${c._id}`)} style={{ cursor: "pointer" }}>
                  <div className={`course-thumb ${c.thumb || "grad-1"}`}>
                    <span className="tag">{c.instructor}</span>
                  </div>
                  <div className="course-body">
                    <h3>{c.title}</h3>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${c.progress || 0}%` }}></div>
                    </div>
                    <div className="course-meta">
                      <div className="tutor-chip">
                        <div className="tutor-dot">{initials(c.instructor)}</div>
                        {c.instructor}
                      </div>
                      <span>{c.progress || 0}%</span>
                    </div>
                    <button onClick={(e) => handleUnenroll(c._id, e)}
                      style={{ marginTop: 4, background: "none", border: "1px solid var(--border-subtle)", borderRadius: 7, padding: "6px 12px", fontSize: 12, color: "var(--danger)", cursor: "pointer", width: "100%" }}>
                      Darse de baja
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
