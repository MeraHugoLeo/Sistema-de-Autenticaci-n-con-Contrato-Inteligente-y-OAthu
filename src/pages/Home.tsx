import React, { useState } from "react";
import { Login } from "../components/Login";
import ResetPassword from "../components/ResetPassword";

export function Home({ onSession }: { onSession: (s: any) => void }) {
  const [view, setView] = useState<"inicio" | "form" | "login">("inicio");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // 🔹 Nuevo: estados para flujo de cambio obligatorio
  const [mustChange, setMustChange] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");

  // 👇 Estado para el modal "Olvidó contraseña"
  const [showForgot, setShowForgot] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const API_URL = import.meta.env.VITE_API_URL;

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const email = `${username}@unesum.edu.ec`;
      setLoginEmail(email); // guardamos para usar en ResetPassword

      const response = await fetch(`${API_URL}/api/auth/verify-user`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.error || "Correo o contraseña incorrectos.");
      }

      // 🔹 Si el backend indica que la contraseña es temporal (12345)
      if (data?.mustChangePassword) {
        setMustChange(true);
      } else {
        // 🔹 Flujo normal: pasamos a la vista de login con Metamask
        setView("login");
      }
    } catch (err: any) {
      setError(err.message || "Error al verificar usuario");
    } finally {
      setLoading(false);
    }
  };

  // 👇 Maneja la recuperación de contraseña
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetMessage(null);

    try {
      const res = await fetch(`${API_URL}/api/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resetEmail }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Error al enviar enlace.");

      setResetMessage(
        data?.message ||
          "✅ Se ha enviado un enlace de recuperación a su correo (si la cuenta está activa)."
      );
      setResetEmail("");
    } catch (err: any) {
      setResetMessage("❌ " + (err.message || "Error al enviar enlace."));
    }
  };

  // 🔹 Si debe cambiar contraseña (porque tiene 12345), mostramos ResetPassword
  if (mustChange) {
    return (
      <ResetPassword
        email={loginEmail}
        onFinish={() => {
          // Al terminar de cambiar la contraseña:
          setMustChange(false);
          setPassword("");
          setView("form"); // vuelve al formulario para que inicie sesión con la nueva clave
        }}
      />
    );
  }

  return (
    <div
      className="d-flex justify-content-center align-items-center vh-100"
      style={{
        background: "linear-gradient(135deg, #d7e9f7 0%, #f9fcff 100%)",
      }}
    >
      <div
        className="card shadow-lg border-0 p-4"
        style={{ width: "440px", borderRadius: "1.5rem" }}
      >
        <div className="card-body text-center">
          {/* Logo */}
          <img
            src="/unesum.png"
            alt="Logo UNESUM"
            className="mb-3"
            style={{ width: "130px" }}
          />

          {/* Pantalla inicial */}
          {view === "inicio" && (
            <>
              <h5 className="text-success fw-semibold mb-2">
                Sistema de Autenticación UNESUM
              </h5>
              <p className="text-secondary mb-4">
                Acceda con su cuenta institucional
              </p>
              <button
                className="btn btn-primary mb-3 fw-semibold"
                style={{ width: "220px" }}
                onClick={() => setView("form")}
              >
                Ingresar al sistema
              </button>
              <button
                className="btn btn-outline-secondary fw-semibold"
                style={{ width: "220px" }}
                onClick={() => (window.location.href = "/register")}
              >
                Registrarse
              </button>
            </>
          )}

          {/* Formulario de login */}
          {view === "form" && (
            <form onSubmit={handleFormSubmit}>
              <p className="text-secondary mb-3">
                Ingrese su usuario institucional
              </p>

              {/* Usuario */}
              <div className="input-group mb-3 shadow-sm rounded-3">
                <span className="input-group-text bg-light">
                  <i className="bi bi-person-fill text-primary"></i>
                </span>
                <input
                  type="text"
                  className="form-control border-0"
                  placeholder="usuario"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
                <span className="input-group-text bg-light text-muted">
                  @unesum.edu.ec
                </span>
              </div>

              {/* Contraseña */}
              <div className="input-group mb-4 shadow-sm rounded-3">
                <span className="input-group-text bg-light">
                  <i className="bi bi-lock-fill text-success"></i>
                </span>
                <input
                  type={showPass ? "text" : "password"}
                  className="form-control border-0"
                  placeholder="Contraseña"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <span
                  className="input-group-text bg-light"
                  style={{ cursor: "pointer" }}
                  onClick={() => setShowPass(!showPass)}
                >
                  <i
                    className={`bi ${
                      showPass ? "bi-eye-slash-fill" : "bi-eye-fill"
                    } text-secondary`}
                  ></i>
                </span>
              </div>

              {/* 🔹 Botón Recuperar Contraseña */}
              <div className="d-flex justify-content-center mb-3">
                <button
                  type="button"
                  className="btn btn-link text-primary fw-semibold p-0 m-0 w-100 text-center"
                  style={{ textDecoration: "none" }}
                  onClick={() => setShowForgot(true)}
                >
                  ¿Olvidó su contraseña?
                </button>
              </div>

              {/* Botón verificar */}
              <div className="d-flex justify-content-center">
                <button
                  className="btn btn-primary fw-semibold"
                  style={{
                    width: "180px",
                    borderRadius: "0.6rem",
                    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.15)",
                  }}
                  type="submit"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Verificando...
                    </>
                  ) : (
                    "Verificar usuario"
                  )}
                </button>
              </div>

              {/* Error */}
              {error && <div className="alert alert-danger mt-3">{error}</div>}

              <button
                className="btn btn-link mt-3"
                type="button"
                onClick={() => setView("inicio")}
              >
                Volver
              </button>
            </form>
          )}

          {/* Conexión con Metamask */}
          {view === "login" && (
            <Login
              email={`${username}@unesum.edu.ec`}
              onSession={onSession}
            />
          )}
        </div>
      </div>

      {/* ===================== MODAL RECUPERAR CONTRASEÑA ===================== */}
      {showForgot && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
          style={{
            background: "rgba(0,0,0,0.45)",
            zIndex: 50,
          }}
        >
          <div
            className="card p-4 shadow-lg"
            style={{ width: "360px", borderRadius: "1rem" }}
          >
            <h5 className="fw-bold text-success mb-2">Recuperar contraseña</h5>
            <p className="text-secondary small">
              Ingrese su correo institucional para enviar el enlace de
              recuperación.
            </p>

            <form onSubmit={handleForgotPassword}>
              <input
                type="email"
                className="form-control mb-3"
                placeholder="usuario@unesum.edu.ec"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                required
              />
              <button className="btn btn-primary w-100 fw-semibold">
                Enviar enlace
              </button>
            </form>

            {resetMessage && (
              <div className="alert alert-info mt-3">{resetMessage}</div>
            )}

            <div className="text-center mt-3">
              <button
                className="btn btn-link text-secondary"
                onClick={() => setShowForgot(false)}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
