"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import { FcGoogle } from "react-icons/fc";
import { FaGithub } from "react-icons/fa";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { getSession, loginWithCredentials, setSession } from "@/lib/session";

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const [banner, setBanner] = useState(null); // { type: "error" | "success", message }
  const [loading, setLoading] = useState(false);

  // Si ya hay sesión activa, saltar directo al dashboard
  useEffect(() => {
    if (getSession()) router.replace("/dashboard");
  }, [router]);

  function goToDashboard(user, provider, token) {
    setSession(user, provider, token);
    router.push("/dashboard");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setBanner(null);

    // SCRUM-11: Implementar validaciones
    const emailOk = email.trim().length > 0 && isValidEmail(email.trim());
    const passOk = password.length >= 6;

    setEmailError(!emailOk);
    setPasswordError(!passOk);

    if (!emailOk || !passOk) {
      setBanner({ type: "error", message: "Revisa los campos marcados antes de continuar." });
      return;
    }

    setLoading(true);
    try {
      const { user, token } = await loginWithCredentials(email.trim(), password);
      setBanner({ type: "success", message: "¡Bienvenido! Redirigiendo a tu dashboard..." });
      setTimeout(() => goToDashboard(user, "credenciales", token), 500);
    } catch (err) {
      setBanner({ type: "error", message: err.message });
      setLoading(false);
    }
  }

  async function handleOAuth(provider) {
    await signIn(provider.toLowerCase(), { callbackUrl: "/dashboard" });
  }

  function handleForgotPassword(e) {
    e.preventDefault();
    setBanner({ type: "success", message: "Funcionalidad de recuperación de contraseña: pendiente (fuera del alcance del Sprint 1)." });
  }

  return (
    <div className="login-shell">
      {/* Panel de marca / visión (izquierda) */}
      <section className="login-visual">
        <div>
          <div className="brand-mark">
            <div className="brand-logo">C</div>
            Cogniti<span className="dot"> Academy</span>
          </div>

          <p className="eyebrow" style={{ marginTop: 48 }}>Plataforma de E-learning</p>
          <h1>
            Especialízate escribiendo <span>código real</span>, no viendo diapositivas.
          </h1>
          <p className="lede">
            Rutas interactivas, mentoría con IA 24/7 y certificación on-chain para desarrolladores que quieren avanzar de verdad.
          </p>

          <ul className="feature-list">
            <li><span className="ico">→</span><span><b>Rutas Interactivas:</b> entornos de código real integrados en el navegador.</span></li>
            <li><span className="ico">→</span><span><b>Mentoría IA:</b> un tutor 24/7 que resuelve dudas de sintaxis y lógica.</span></li>
            <li><span className="ico">→</span><span><b>Certificación On-Chain:</b> credenciales verificables para tu perfil profesional.</span></li>
          </ul>
        </div>

        <div className="quote-card">
          &quot;Hacemos este sprint para validar el núcleo del aprendizaje interactivo antes de que la competencia sature el mercado de cursos pasivos.&quot;
        </div>
      </section>

      {/* Formulario de login (derecha) */}
      <section className="login-form-side">
        <div className="login-card">
          <h2>Bienvenido de vuelta</h2>
          <p className="sub">Inicia sesión para continuar tu ruta de aprendizaje.</p>

          {banner && <div className={`banner show ${banner.type}`}>{banner.message}</div>}

          <form onSubmit={handleSubmit} noValidate>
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
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button type="button" className="toggle-pass" onClick={() => setShowPassword((v) => !v)}>
                  {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                </button>
              </div>
              <div className="error-msg">Mínimo 6 caracteres.</div>
            </div>

            <div className="row-between">
              <label className="checkbox-line">
                <input type="checkbox" /> Recordarme
              </label>
              <a href="#" className="link-muted" onClick={handleForgotPassword}>¿Olvidaste tu contraseña?</a>
            </div>

            <button type="submit" className={`btn-primary ${loading ? "is-loading" : ""}`} disabled={loading}>
              <span className="spinner"></span>
              <span className="btn-label">Iniciar sesión</span>
            </button>
          </form>

          <div className="divider">O continúa con</div>

          <div className="oauth-row">
            <button className="btn-oauth" type="button" onClick={() => handleOAuth("Google")}><FcGoogle size={18} /> Google</button>
            <button className="btn-oauth" type="button" onClick={() => handleOAuth("GitHub")}><FaGithub size={18} /> GitHub</button>
          </div>

          <div className="demo-hint">
            ¿No tienes cuenta? <a href="/register" className="link-muted">Crear cuenta</a>
          </div>
          <div className="demo-hint" style={{ marginTop: 8 }}>
            Cuenta de prueba: <code>demo@cogniti.academy</code> / <code>demo1234</code>
          </div>
        </div>
      </section>
    </div>
  );
}
