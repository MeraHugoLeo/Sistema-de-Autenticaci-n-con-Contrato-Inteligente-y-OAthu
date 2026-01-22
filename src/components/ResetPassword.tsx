import React, { useState } from "react";

export default function ResetPassword({
  email,
  onFinish,
}: {
  email: string;
  onFinish: () => void;
}) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+=\[\]{};':",.<>/?\\|`~]).{8,}$/;

  // Reglas individuales para mostrar los checks
  const hasLength = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[!@#$%^&*()_\-+=\[\]{};':",.<>/?\\|`~]/.test(password);

  const passwordsMatch =
    password.length > 0 && confirmPassword.length > 0 && password === confirmPassword;

  const getPasswordStrength = (pwd: string) => {
    if (!pwd) return { label: "", color: "", width: "0%" };
    let score = 0;
    if (hasLength) score++;
    if (hasUpper) score++;
    if (hasLower) score++;
    if (hasNumber) score++;
    if (hasSpecial) score++;

    if (score <= 2) return { label: "Débil", color: "bg-danger", width: "33%" };
    if (score === 3 || score === 4)
      return { label: "Media", color: "bg-warning", width: "66%" };
    return { label: "Fuerte", color: "bg-success", width: "100%" };
  };

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!passwordRegex.test(password)) {
      return setToast({
        type: "error",
        message:
          "La contraseña no cumple los requisitos de seguridad (8 caracteres, mayúscula, minúscula, número y carácter especial).",
      });
    }

    if (password !== confirmPassword) {
      return setToast({
        type: "error",
        message: "Las contraseñas no coinciden.",
      });
    }

    setLoading(true);

    try {
      const resp = await fetch(
        `${import.meta.env.VITE_API_URL}/api/auth/activar-cuenta`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await resp.json();

      if (!resp.ok)
        throw new Error(data.error || "Error al actualizar la contraseña.");

      setToast({
        type: "success",
        message: "Contraseña actualizada correctamente. Ahora puedes iniciar sesión.",
      });

      setTimeout(() => onFinish(), 1800); // tu Home te regresa al login
    } catch (error: any) {
      setToast({ type: "error", message: error.message });
    }

    setLoading(false);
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
          borderRadius: "1.2rem",
          backgroundColor: "#ffffffee",
          backdropFilter: "blur(8px)",
        }}
      >
        <div className="card-body">
          <h4 className="text-center fw-bold mb-3 text-primary">
            Actualizar contraseña
          </h4>
          <p className="text-center text-muted small mb-4">
            Estás actualizando la contraseña de <strong>{email}</strong>.  
            Asegúrate de recordar la nueva clave para futuros ingresos.
          </p>

          {toast && (
            <div
              className={`alert alert-${
                toast.type === "success" ? "success" : "danger"
              }`}
              role="alert"
            >
              {toast.message}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Nueva contraseña */}
            <div className="mb-3">
              <label className="form-label fw-semibold">Nueva contraseña</label>
              <div className="input-group shadow-sm rounded-3">
                <span className="input-group-text bg-light">
                  <i className="bi bi-lock-fill text-success"></i>
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  className="form-control border-0"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ingrese la nueva contraseña"
                  required
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Ocultar" : "Mostrar"}
                </button>
              </div>

              {/* Fortaleza */}
              {password && (
                <div className="mt-2">
                  <div className="progress" style={{ height: "6px" }}>
                    <div
                      className={`progress-bar ${strength.color}`}
                      style={{ width: strength.width, transition: "width 0.3s" }}
                    ></div>
                  </div>
                  <small className="text-muted">
                    Fortaleza: <strong>{strength.label}</strong>
                  </small>
                </div>
              )}
            </div>

            {/* Confirmar contraseña */}
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Confirmar contraseña
              </label>
              <div className="input-group shadow-sm rounded-3">
                <span className="input-group-text bg-light">
                  <i className="bi bi-shield-lock-fill text-primary"></i>
                </span>
                <input
                  type={showConfirm ? "text" : "password"}
                  className="form-control border-0"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repita la contraseña"
                  required
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setShowConfirm(!showConfirm)}
                >
                  {showConfirm ? "Ocultar" : "Mostrar"}
                </button>
              </div>

              {/* Mensaje de coincidencia */}
              {confirmPassword && (
                <small
                  className={
                    passwordsMatch ? "text-success d-block mt-1" : "text-danger d-block mt-1"
                  }
                >
                  {passwordsMatch
                    ? "✔ Las contraseñas coinciden."
                    : "✖ Las contraseñas no coinciden."}
                </small>
              )}
            </div>

            {/* Requisitos */}
            <div className="mb-3">
              <small className="text-muted d-block mb-1">
                La contraseña debe contener:
              </small>
              <ul className="list-unstyled small mb-0">
                <li className={hasLength ? "text-success" : "text-muted"}>
                  {hasLength ? "✔" : "•"} Mínimo 8 caracteres
                </li>
                <li className={hasUpper ? "text-success" : "text-muted"}>
                  {hasUpper ? "✔" : "•"} Al menos una letra mayúscula
                </li>
                <li className={hasLower ? "text-success" : "text-muted"}>
                  {hasLower ? "✔" : "•"} Al menos una letra minúscula
                </li>
                <li className={hasNumber ? "text-success" : "text-muted"}>
                  {hasNumber ? "✔" : "•"} Al menos un número
                </li>
                <li className={hasSpecial ? "text-success" : "text-muted"}>
                  {hasSpecial ? "✔" : "•"} Al menos un carácter especial
                </li>
              </ul>
            </div>

            <button
              className="btn btn-primary w-100 fw-semibold"
              disabled={loading}
              style={{ borderRadius: "0.7rem" }}
            >
              {loading ? "Actualizando..." : "Guardar nueva contraseña"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
