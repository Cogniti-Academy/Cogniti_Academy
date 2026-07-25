"use client";

import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { clearSession, getSession } from "@/lib/session";
import { useState } from "react";

function notifySoon(e) {
  e.preventDefault();
  alert("Disponible en un próximo sprint.");
}

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: nextAuthSession } = useSession();
  const [localSession] = useState(() => getSession());

  const session = nextAuthSession
    ? { name: nextAuthSession.user.name, email: nextAuthSession.user.email, provider: nextAuthSession.provider || "oauth" }
    : localSession;

  const firstName = session?.name?.split(" ")[0] || "";

  function handleLogout() {
    clearSession();
    if (nextAuthSession) signOut({ callbackUrl: "/" });
    else router.push("/");
  }

  return (
    <aside className="sidebar">
      <div className="brand-mark">
        <div className="brand-logo">C</div> Cogniti Academy
      </div>

      <nav className="nav-group">
        <a className={`nav-item ${pathname === "/dashboard" ? "active" : ""}`} href="/dashboard"><span className="ico">🎬</span> Mis Cursos</a>
        <a className={`nav-item ${pathname === "/courses" ? "active" : ""}`} href="/courses"><span className="ico">🗂</span> Catálogo de Cursos</a>
        <a className="nav-item" href="#" onClick={notifySoon}><span className="ico">🎓</span> Certificaciones</a>
        <a className="nav-item" href="#" onClick={notifySoon}><span className="ico">🤖</span> Mentoría IA</a>

        <div className="nav-title">Cuenta</div>
        <a className="nav-item" href="#" onClick={notifySoon}><span className="ico">⚙</span> Configuración</a>
        {session?.role === "admin" && (
          <a className={`nav-item ${pathname === "/admin" ? "active" : ""}`} href="/admin"><span className="ico">🛠</span> Panel Admin</a>
        )}
      </nav>

      <div className="sidebar-footer">
        <div className="user-chip" style={{ marginBottom: 12 }}>
          <div className="avatar">{firstName.charAt(0).toUpperCase()}</div>
          <div className="who">
            <span className="name">{session?.name}</span>
            <span className="role">{session?.provider === "credenciales" ? "Sesión activa" : `Vía ${session?.provider}`}</span>
          </div>
        </div>
        <button className="logout-btn" style={{ width: "100%" }} onClick={handleLogout}>Cerrar sesión</button>
      </div>
    </aside>
  );
}
