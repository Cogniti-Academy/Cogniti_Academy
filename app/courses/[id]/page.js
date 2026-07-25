"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { getSession, getToken, getOrCreateOAuthToken } from "@/lib/session";
import { useSession } from "next-auth/react";
import Sidebar from "@/app/components/Sidebar";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

function getYoutubeId(url) {
  const match = url?.match(/(?:v=|youtu\.be\/)([^&\s]+)/);
  return match ? match[1] : null;
}

export default function CoursePage() {
  const router = useRouter();
  const { id } = useParams();
  const { data: nextAuthSession, status } = useSession();
  const [localSession] = useState(() => getSession());
  const session = nextAuthSession
    ? { name: nextAuthSession.user.name, email: nextAuthSession.user.email, token: null }
    : localSession;

  const [course, setCourse] = useState(null);
  const [activeLesson, setActiveLesson] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (status === "loading") return;
    if (!session) { router.replace("/"); return; }
    fetchCourse();
  }, [status, id]);

  async function fetchCourse() {
    let token = getToken();
    if (!token && session?.email) {
      try { token = await getOrCreateOAuthToken(session.email, session.name); } catch { /* ignore */ }
    }
    const res = await fetch(`${API_URL}/api/courses/${id}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "No tienes acceso a este curso.");
      return;
    }
    const data = await res.json();
    setCourse(data);
  }

  if (error) return (
    <div style={{ minHeight: "100vh", background: "var(--bg-base)", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}>
      <p style={{ color: "var(--danger)" }}>{error}</p>
      <button onClick={() => router.push("/courses")} style={{ background: "var(--accent-gradient)", border: "none", borderRadius: 8, padding: "10px 20px", fontWeight: 700, color: "#06121c", cursor: "pointer" }}>
        Ver catálogo
      </button>
    </div>
  );

  if (!course) return null;

  const lesson = course.lessons?.[activeLesson];
  const videoId = getYoutubeId(lesson?.youtubeUrl);

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-col" style={{ display: "grid", gridTemplateColumns: "220px 1fr", minWidth: 0 }}>
        {/* Lista de lecciones */}
        <div style={{ background: "var(--bg-panel)", borderRight: "1px solid var(--border-subtle)", padding: "24px 16px", display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 12, color: "var(--text-primary)" }}>{course.title}</div>
          {course.lessons?.map((l, i) => (
            <button key={i} onClick={() => setActiveLesson(i)}
              style={{ background: activeLesson === i ? "var(--accent-soft)" : "none", color: activeLesson === i ? "var(--accent-strong)" : "var(--text-secondary)", border: "none", borderRadius: 8, padding: "10px 12px", fontSize: 13, fontWeight: 600, textAlign: "left", cursor: "pointer" }}>
              {i + 1}. {l.title}
            </button>
          ))}
        </div>

        {/* Contenido */}
        <main style={{ padding: "32px 40px", overflowY: "auto" }}>
          {lesson ? (
            <>
              <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 20 }}>{lesson.title}</h1>
              {videoId && (
                <div style={{ position: "relative", paddingBottom: "56.25%", height: 0, borderRadius: "var(--radius-md)", overflow: "hidden", marginBottom: 28 }}>
                  <iframe
                    src={`https://www.youtube.com/embed/${videoId}`}
                    style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%" }}
                    allowFullScreen
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  />
                </div>
              )}
              {lesson.content && (
                <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-md)", padding: "20px 24px", color: "var(--text-secondary)", fontSize: 14, lineHeight: 1.7 }}>
                  {lesson.content}
                </div>
              )}
              <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
                {activeLesson > 0 && (
                  <button onClick={() => setActiveLesson((i) => i - 1)}
                    style={{ background: "none", border: "1px solid var(--border-subtle)", borderRadius: 8, padding: "10px 20px", color: "var(--text-secondary)", cursor: "pointer", fontWeight: 600 }}>
                    ← Anterior
                  </button>
                )}
                {activeLesson < course.lessons.length - 1 && (
                  <button onClick={() => setActiveLesson((i) => i + 1)}
                    style={{ background: "var(--accent-gradient)", border: "none", borderRadius: 8, padding: "10px 20px", color: "#06121c", cursor: "pointer", fontWeight: 700 }}>
                    Siguiente →
                  </button>
                )}
              </div>
            </>
          ) : (
            <p style={{ color: "var(--text-muted)" }}>Este curso no tiene lecciones aún.</p>
          )}
        </main>
      </div>
    </div>
  );
}
