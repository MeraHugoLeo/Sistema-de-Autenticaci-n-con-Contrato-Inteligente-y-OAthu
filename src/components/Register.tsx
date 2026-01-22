import React, { useState } from "react";

export function Register({ onRegister }: { onRegister: () => void }) {
  const [nombres, setNombres] = useState("");
  const [apellidos, setApellidos] = useState("");
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+=\[\]{};':",.<>/?\\|`~]).{8,}$/;

  // Calcular la fortaleza de contraseña
  const getPasswordStrength = (pwd: string) => {
    if (!pwd) return { label: "", color: "", width: "0%" };
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[a-z]/.test(pwd)) score++;
    if (/\d/.test(pwd)) score++;
    if (/[!@#$%^&*()_\-+=\[\]{};':",.<>/?\\|`~]/.test(pwd)) score++;

    if (score <= 2) return { label: "Débil", color: "bg-danger", width: "33%" };
    if (score === 3) return { label: "Media", color: "bg-warning", width: "66%" };
    return { label: "Fuerte", color: "bg-success", width: "100%" };
  };

  const strength = getPasswordStrength(password);

  const handleCorreoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/@|\.com/gi, "");
    setCorreo(value);
  };

  const mostrarToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!nombres.trim() || !apellidos.trim()) {
      mostrarToast("error", "⚠️ Nombres y apellidos son obligatorios.");
      return;
    }

    if (!correo.trim()) {
      mostrarToast("error", "⚠️ El correo institucional es obligatorio.");
      return;
    }

    if (!/^[a-zA-Z0-9._-]+$/.test(correo)) {
      mostrarToast(
        "error",
        "⚠️ El usuario del correo solo puede contener letras, números, puntos, guiones y guion bajo."
      );
      return;
    }

    if (!passwordRegex.test(password)) {
      mostrarToast(
        "error",
        "⚠️ La contraseña debe tener mínimo 8 caracteres, una mayúscula, una minúscula, un número y un carácter especial."
      );
      return;
    }

    if (password !== confirmPassword) {
      mostrarToast("error", "⚠️ Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);
    try {
      const emailCompleto = `${correo}@unesum.edu.ec`;
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({
          nombres,
          apellidos,
          email: emailCompleto,
          password,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error || "❌ Error al registrar usuario");
      }

      mostrarToast(
        "success",
        "✅ Registro exitoso. Revisa tu bandeja de entrada para activar tu cuenta."
      );
      setTimeout(() => onRegister(), 2000);
    } catch (err: any) {
      mostrarToast("error", err.message || "❌ Error al registrar usuario");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="d-flex justify-content-center align-items-center vh-100"
      style={{
        background: "linear-gradient(135deg, #d9f2e6 0%, #e8f4fb 100%)",
      }}
    >
      <div
        className="card shadow-lg border-0 p-4"
        style={{
          width: "520px",
          borderRadius: "1rem",
          backgroundColor: "#ffffffee",
          backdropFilter: "blur(8px)",
        }}
      >
        <div className="card-body">
          <h5 className="text-center text-success fw-bold mb-4">
            Registro de Nuevo Usuario
          </h5>

          <form onSubmit={handleRegister}>
            {/* Nombres */}
            <div className="mb-3 input-group shadow-sm rounded-3">
              <span className="input-group-text bg-light">
                <i className="bi bi-person-fill text-primary"></i>
              </span>
              <input
                type="text"
                className="form-control border-0"
                placeholder="Nombres"
                value={nombres}
                onChange={(e) => setNombres(e.target.value)}
                required
              />
            </div>

            {/* Apellidos */}
            <div className="mb-3 input-group shadow-sm rounded-3">
              <span className="input-group-text bg-light">
                <i className="bi bi-person-lines-fill text-primary"></i>
              </span>
              <input
                type="text"
                className="form-control border-0"
                placeholder="Apellidos"
                value={apellidos}
                onChange={(e) => setApellidos(e.target.value)}
                required
              />
            </div>

            {/* Usuario institucional */}
            <div
              className="mb-3 input-group shadow-sm rounded-3 d-flex"
              style={{ alignItems: "stretch" }}
            >
              <span className="input-group-text bg-light">
                <i className="bi bi-envelope-fill text-success"></i>
              </span>
              <input
                type="text"
                className="form-control border-0 flex-grow-1"
                placeholder="Usuario de correo institucional"
                value={correo}
                onChange={handleCorreoChange}
                required
              />
              <span
                className="input-group-text bg-light text-muted"
                style={{ whiteSpace: "nowrap", fontSize: "0.9rem" }}
              >
                @unesum.edu.ec
              </span>
            </div>

            {/* Crear contraseña */}
            <div className="mb-2 input-group shadow-sm rounded-3">
              <span className="input-group-text bg-light">
                <i className="bi bi-lock-fill text-success"></i>
              </span>
              <input
                type={showPassword ? "text" : "password"}
                className="form-control border-0"
                placeholder="Crear contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <span
                className="input-group-text bg-light"
                style={{ cursor: "pointer" }}
                onClick={() => setShowPassword(!showPassword)}
              >
                <i
                  className={`bi ${
                    showPassword ? "bi-eye-slash-fill" : "bi-eye-fill"
                  } text-secondary`}
                ></i>
              </span>
            </div>

            {/* Indicador visual de fortaleza */}
            {password && (
              <div className="mb-3">
                <div className="progress" style={{ height: "6px" }}>
                  <div
                    className={`progress-bar ${strength.color}`}
                    style={{ width: strength.width, transition: "width 0.3s" }}
                  ></div>
                </div>
                <small className="text-muted">{`Fortaleza: ${strength.label}`}</small>
              </div>
            )}

            {/* Confirmar contraseña */}
            <div className="mb-4 input-group shadow-sm rounded-3">
              <span className="input-group-text bg-light">
                <i className="bi bi-shield-lock-fill text-success"></i>
              </span>
              <input
                type={showConfirm ? "text" : "password"}
                className="form-control border-0"
                placeholder="Verificar contraseña"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <span
                className="input-group-text bg-light"
                style={{ cursor: "pointer" }}
                onClick={() => setShowConfirm(!showConfirm)}
              >
                <i
                  className={`bi ${
                    showConfirm ? "bi-eye-slash-fill" : "bi-eye-fill"
                  } text-secondary`}
                ></i>
              </span>
            </div>

            {/* Botones */}
            <div className="text-center">
              <button
                className="btn fw-semibold text-white"
                style={{
                  width: "220px",
                  backgroundColor: "#1E8449",
                }}
                type="submit"
                disabled={loading}
              >
                {loading ? "Registrando..." : "Registrarse"}
              </button>

              <div className="mt-3">
                <button
                  type="button"
                  className="btn btn-link text-decoration-none"
                  onClick={onRegister}
                >
                  Volver
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div
          className={`toast align-items-center text-bg-${
            toast.type === "success" ? "success" : "danger"
          } border-0 show position-fixed top-0 end-0 m-3 shadow`}
          role="alert"
          aria-live="assertive"
          aria-atomic="true"
        >
          <div className="d-flex">
            <div className="toast-body">{toast.message}</div>
            <button
              type="button"
              className="btn-close btn-close-white me-2 m-auto"
              aria-label="Close"
              onClick={() => setToast(null)}
            ></button>
          </div>
        </div>
      )}
    </div>
  );
}
