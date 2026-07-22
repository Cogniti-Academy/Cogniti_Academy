"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { clearSession, getSession } from "@/lib/session";

const inProgressCourses = [
  {
    title: "Fundamentos de JavaScript Moderno",
    tutor: "A. Fermín",
    progress: 68,
    thumb: "grad-1",
    tag: "Ruta Frontend",
  },
  {
    title: "React desde Cero: Componentes y Hooks",
    tutor: "M. Disner",
    progress: 42,
    thumb: "grad-2",
    tag: "Ruta Frontend",
  },
  {
    title: "APIs REST con Node.js y Express",
    tutor: "L. Vargas",
    progress: 15,
    thumb: "grad-3",
    tag: "Ruta Backend",
  },
];

const completedCourses = [
  { title: "Lógica de Programación 101", date: "14 ene 2026" },
  { title: "Git y Control de Versiones", date: "02 dic 2025" },
];

function initials(name) {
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

  useEffect(() => {
    if (status === "loading") return;
    if (!session) router.replace("/");
  }, [session, status, router]);

  function handleLogout() {
    clearSession();
    if (nextAuthSession) signOut({ callbackUrl: "/" });
    else router.push("/");
  }

  if (status === "loading" || !session) return null;

  const firstName = session.name.split(" ")[0];

  return (
    <div className="app-shell">
      {/* Sidebar (SCRUM-14: acceso rápido a cursos) */}
      <aside className="sidebar">
        <div className="brand-mark">
          <div className="brand-logo">C</div> Cogniti Academy
        </div>

        <nav className="nav-group">
          <a className="nav-item active" href="/dashboard"><span className="ico">▦</span> Dashboard</a>
          <a className="nav-item" href="#" onClick={notifySoon}><span className="ico">🗂</span> Catálogo de Rutas</a>
          <a className="nav-item" href="#" onClick={notifySoon}><span className="ico">🎬</span> Mis Cursos</a>
          <a className="nav-item" href="#" onClick={notifySoon}><span className="ico">🎓</span> Certificaciones</a>
          <a className="nav-item" href="#" onClick={notifySoon}><span className="ico">🤖</span> Mentoría IA</a>

          <div className="nav-title">Cuenta</div>
          <a className="nav-item" href="#" onClick={notifySoon}><span className="ico">⚙</span> Configuración</a>
        </nav>

        <div className="sidebar-footer">
          <div style={{ fontSize: 11.5, color: "var(--text-muted)", lineHeight: 1.5 }}>
            Sprint 1 · MVP<br />Cogniti Academy 2026
          </div>
        </div>
      </aside>

      <div className="main-col">
        {/* Topbar */}
        <header className="topbar">
          <div className="search-box">
            🔍 <input type="text" placeholder="Buscar cursos, rutas, recursos..." />
          </div>

          <div className="topbar-actions">
            <button className="icon-btn" title="Notificaciones">
              🔔<span className="badge-dot"></span>
            </button>
            <button className="icon-btn" title="Configuración">⚙</button>

            <div className="user-chip">
              <div className="avatar">{firstName.charAt(0).toUpperCase()}</div>
              <div className="who">
                <span className="name">{session.name}</span>
                <span className="role">{session.provider === "credenciales" ? "Sesión activa" : `Vía ${session.provider}`}</span>
              </div>
            </div>
            <button className="logout-btn" onClick={handleLogout}>Cerrar sesión</button>
          </div>
        </header>

        <main className="content">
          <div className="page-head">
            <h1>Hola, {firstName} 👋</h1>
            <p>Continúa donde lo dejaste o explora algo nuevo hoy.</p>
          </div>

          {/* Accesos rápidos (SCRUM-14) */}
          <div className="quick-grid">
            <div className="quick-card" onClick={notifySoon}>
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

          {/* Continuar aprendiendo */}
          <div className="section-head">
            <h2>Continuar aprendiendo</h2>
            <a href="#" className="see-all" onClick={notifySoon}>Ver todo →</a>
          </div>
          <div className="course-grid">
            {inProgressCourses.map((c) => (
              <div className="course-card" key={c.title}>
                <div className={`course-thumb ${c.thumb}`}>
                  <span className="tag">{c.tag}</span>
                </div>
                <div className="course-body">
                  <h3>{c.title}</h3>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${c.progress}%` }}></div>
                  </div>
                  <div className="course-meta">
                    <div className="tutor-chip">
                      <div className="tutor-dot">{initials(c.tutor)}</div>
                      {c.tutor}
                    </div>
                    <span>{c.progress}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Cursos completados */}
          <div className="section-head">
            <h2>Cursos completados</h2>
          </div>
          <div className="completed-list">
            {completedCourses.map((c) => (
              <div className="completed-row" key={c.title}>
                <div className="left">
                  <div className="ico-done">✓</div>
                  <div>
                    <h4>{c.title}</h4>
                    <div className="date">Completado · {c.date}</div>
                  </div>
                </div>
                <a href="#" className="cert-link" onClick={notifySoon}>Descargar certificado ↗</a>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
