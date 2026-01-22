// src/components/ForgotPassword.tsx
import React, { useState } from "react";

export default function ForgotPassword({ onBack }: { onBack: () => void }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const API = import.meta.env.VITE_API_URL;

  const mostrarToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      mostrarToast("error", "⚠️ Debes ingresar tu correo institucional.");
      return;
    }

    setLoading(true);
    try {
      const resp = await fetch(`${API}/api/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({ email }),
      });

      const data = await resp.json().catch(() => null);

      if (!resp.ok) {
        throw new Error(data?.error || "Error al solicitar el enlace.");
      }

      mostrarToast(
        "success",
        data?.message ||
          "Si el correo existe y la cuenta está activa, se enviará un enlace para restablecer la contraseña."
      );
    } catch (err: any) {
      mostrarToast("error", err.message || "Error al solicitar el enlace.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="d-flex justify-content-center align-items-center vh-100"
      style={{
        background: "linear-gradient(135deg, #f0f4ff 0%, #e8fff4 100%)",
      }}
    >
      <div
        className="card shadow-lg border-0 p-4"
        style={{ width: "420px", borderRadius: "1rem" }}
      >
        <div className="card-body">
          <h5 className="text-center text-primary fw-bold mb-3">
            Recuperar contraseña
          </h5>
          <p className="text-center text-muted small mb-4">
            Ingresa tu correo institucional. Si tu cuenta está activa,
            recibirás un enlace válido por <b>15 minutos</b>.
          </p>

          {toast && (
            <div
              className={`alert alert-${
                toast.type === "success" ? "success" : "danger"
              }`}
            >
              {toast.message}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3 input-group shadow-sm rounded-3">
              <span className="input-group-text bg-light">
                <i className="bi bi-envelope-fill text-primary"></i>
              </span>
              <input
                type="email"
                className="form-control border-0"
                placeholder="correo@unesum.edu.ec"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <button
              className="btn btn-primary w-100 fw-semibold"
              type="submit"
              disabled={loading}
            >
              {loading ? "Enviando enlace..." : "Enviar enlace de recuperación"}
            </button>

            <div className="text-center mt-3">
              <button
                type="button"
                className="btn btn-link text-decoration-none"
                onClick={onBack}
              >
                Volver
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
