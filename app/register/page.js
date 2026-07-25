"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { setSession } from "@/lib/session";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [nameError, setNameError] = useState(false);
  const [emailError, setEmailError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const [banner, setBanner] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setBanner(null);

    const nameOk = name.trim().length >= 2;
    const emailOk = isValidEmail(email.trim());
    const passOk = password.length >= 6;

    setNameError(!nameOk);
    setEmailError(!emailOk);
    setPasswordError(!passOk);

    if (!nameOk || !emailOk || !passOk) {
      setBanner({ type: "error", message: "Revisa los campos marcados antes de continuar." });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al crear la cuenta.");

      setSession(data.user, "credenciales", data.token);
      setBanner({ type: "success", message: "¡Cuenta creada! Redirigiendo..." });
      setTimeout(() => router.push("/dashboard"), 500);
    } catch (err) {
      setBanner({ type: "error", message: err.message });
      setLoading(false);
    }
  }

  return (
    <div className="login-shell">
      <section className="login-visual">
        <div>
          <div className="brand-mark">
            <div className="brand-logo">C</div>
            Cogniti<span className="dot"> Academy</span>
          </div>

          <p className="eyebrow" style={{ marginTop: 48 }}>Plataforma de E-learning</p>
          <h1>
            Empieza hoy tu ruta hacia el <span>desarrollo profesional</span>.
          </h1>
          <p className="lede">
            Crea tu cuenta gratis y accede a rutas interactivas, mentoría con IA 24/7 y certificaciones verificables.
          </p>

          <ul className="feature-list">
            <li><span className="ico">→</span><span><b>Rutas Interactivas:</b> entornos de código real integrados en el navegador.</span></li>
            <li><span className="ico">→</span><span><b>Mentoría IA:</b> un tutor 24/7 que resuelve dudas de sintaxis y lógica.</span></li>
            <li><span className="ico">→</span><span><b>Certificación On-Chain:</b> credenciales verificables para tu perfil profesional.</span></li>
          </ul>
        </div>

        <div className="quote-card">
          &quot;La mejor inversión que puedes hacer es en ti mismo. Empieza con código real, no con diapositivas.&quot;
        </div>
      </section>

      <section className="login-form-side">
        <div className="login-card">
          <h2>Crear cuenta</h2>
          <p className="sub">Completa los datos para comenzar tu aprendizaje.</p>

          {banner && <div className={`banner show ${banner.type}`}>{banner.message}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className={`field ${nameError ? "has-error" : ""}`}>
              <label htmlFor="name">Nombre completo</label>
              <div className="input-wrap">
                <input
                  type="text"
                  id="name"
                  autoComplete="name"
                  placeholder="Tu nombre"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="error-msg">Ingresa tu nombre (mínimo 2 caracteres).</div>
            </div>

            <div className={`field ${emailError ? "has-error" : ""}`}>
              <label htmlFor="email">Correo electrónico</label>
              <div className="input-wrap">
                <input
                  type="text"
                  id="email"
                  autoComplete="username"
                  placeholder="tucorreo@ejemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="error-msg">Ingresa un correo válido.</div>
            </div>

            <div className={`field ${passwordError ? "has-error" : ""}`}>
              <label htmlFor="password">Contraseña</label>
              <div className="input-wrap">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  autoComplete="new-password"
                  placeholder="Mínimo 6 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button type="button" className="toggle-pass" onClick={() => setShowPassword((v) => !v)}>
                  {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                </button>
              </div>
              <div className="error-msg">Mínimo 6 caracteres.</div>
            </div>

            <button type="submit" className={`btn-primary ${loading ? "is-loading" : ""}`} disabled={loading}>
              <span className="spinner"></span>
              <span className="btn-label">Crear cuenta</span>
            </button>
          </form>

          <div className="demo-hint">
            ¿Ya tienes cuenta? <a href="/" className="link-muted">Inicia sesión</a>
          </div>
        </div>
      </section>
    </div>
  );
}
