"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSession, getToken, getOrCreateOAuthToken } from "@/lib/session";
import { useSession } from "next-auth/react";
import Sidebar from "@/app/components/Sidebar";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function CoursesPage() {
  const router = useRouter();
  const { data: nextAuthSession, status } = useSession();
  const [localSession] = useState(() => getSession());
  const session = nextAuthSession
    ? { name: nextAuthSession.user.name, email: nextAuthSession.user.email, token: null }
    : localSession;

  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(null);
  const [banner, setBanner] = useState(null);

  useEffect(() => {
    if (status === "loading") return;
    if (!session) { router.replace("/"); return; }
    fetchData();
  }, [status]);

  async function fetchData() {
    let token = getToken();
    if (!token && session?.email) {
      try { token = await getOrCreateOAuthToken(session.email, session.name); } catch { /* ignore */ }
    }
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const [coursesRes, enrollRes] = await Promise.all([
      fetch(`${API_URL}/api/courses`),
      fetch(`${API_URL}/api/enrollments`, { headers }),
    ]);
    const coursesData = await coursesRes.json();
    const enrollData = enrollRes.ok ? await enrollRes.json() : [];
    setCourses(Array.isArray(coursesData) ? coursesData : []);
    setEnrollments(Array.isArray(enrollData) ? enrollData.map((e) => e._id?.toString()) : []);
    setLoading(false);
  }

  async function handleEnroll(courseId) {
    setEnrolling(courseId);
    setBanner(null);
    let token = getToken();
    if (!token && session?.email) {
      try { token = await getOrCreateOAuthToken(session.email, session.name); } catch { /* ignore */ }
    }
    try {
      const res = await fetch(`${API_URL}/api/enrollments/${courseId}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setEnrollments((prev) => [...prev, courseId]);
      setBanner({ type: "success", message: "¡Inscripción exitosa! Ya puedes ver el curso." });
    } catch (err) {
      setBanner({ type: "error", message: err.message });
    } finally {
      setEnrolling(null);
    }
  }

  if (loading) return null;

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-col">
        <main className="content">
          <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>Catálogo de Cursos</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 14, marginBottom: 28 }}>Explora y únete a los cursos disponibles.</p>

          {banner && <div className={`banner show ${banner.type}`} style={{ marginBottom: 20 }}>{banner.message}</div>}

          {courses.length === 0 && (
            <p style={{ color: "var(--text-muted)" }}>No hay cursos disponibles aún.</p>
          )}

          <div className="course-grid">
            {courses.map((c) => {
              const enrolled = enrollments.includes(c._id?.toString());
              return (
                <div className="course-card" key={c._id}>
                  <div className={`course-thumb ${c.thumb || "grad-1"}`}>
                    <span className="tag">{c.instructor}</span>
                  </div>
                  <div className="course-body">
                    <h3>{c.title}</h3>
                    <p style={{ fontSize: 12.5, color: "var(--text-secondary)", margin: "0 0 12px", lineHeight: 1.5 }}>{c.description}</p>
                    {enrolled ? (
                      <button onClick={() => router.push(`/courses/${c._id}`)}
                        style={{ width: "100%", background: "var(--accent-gradient)", border: "none", borderRadius: 8, padding: "9px", fontSize: 13, fontWeight: 700, color: "#06121c", cursor: "pointer" }}>
                        Continuar →
                      </button>
                    ) : (
                      <button onClick={() => handleEnroll(c._id?.toString())} disabled={enrolling === c._id?.toString()}
                        style={{ width: "100%", background: "var(--accent-soft)", border: "1px solid var(--accent)", borderRadius: 8, padding: "9px", fontSize: 13, fontWeight: 700, color: "var(--accent-strong)", cursor: "pointer" }}>
                        {enrolling === c._id?.toString() ? "Inscribiendo..." : "Inscribirme"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
}
