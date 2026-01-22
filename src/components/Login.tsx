import React, { useState } from "react";
import { jwtDecode } from "jwt-decode";

declare global {
  interface Window {
    ethereum?: any;
  }
}

export function Login({
  email,
  onSession,
}: {
  email: string;
  onSession: (s: any) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [noMetamask, setNoMetamask] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL ;

  const handleLogin = async () => {
    setError(null);
    setLoading(true);

    try {
      if (!window.ethereum) {
        setNoMetamask(true);
        setLoading(false);
        return;
      }

      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });
      const walletAddress = accounts[0];
      if (!walletAddress) throw new Error("No se pudo obtener la dirección de la wallet.");

      const message = `Iniciar sesión en UNESUM con wallet: ${walletAddress}`;
      const signature = await window.ethereum.request({
        method: "personal_sign",
        params: [message, walletAddress],
      });

      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, walletAddress, signature }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Error de autenticación con wallet");

      const decoded: any = jwtDecode(data.token);
      const issuedAt = new Date(decoded.iat * 1000).toLocaleString("es-EC");
      const expiresAt = new Date(decoded.exp * 1000).toLocaleString("es-EC");

      onSession({
        session: {
          email,
          walletAddress,
          token: data.token,
          issuedAt,
          expiresAt,
          txHash: data.txHash || null,
        },
      });

      window.location.href = "/dashboard";
    } catch (err: any) {
      console.error("❌ Error de autenticación con wallet:", err);
      setError(err.message || "Error al iniciar sesión con Metamask");
    } finally {
      setLoading(false);
    }
  };

  if (noMetamask) {
    return (
      <div className="text-center">
        <div className="alert alert-warning">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          Metamask no está instalado en este navegador.
        </div>
        <p className="text-secondary small mb-3">
          Descárgalo desde{" "}
          <a
            href="https://metamask.io/download/"
            target="_blank"
            rel="noopener noreferrer"
          >
            metamask.io
          </a>{" "}
          y vuelve a intentarlo.
        </p>
        <button
          className="btn btn-outline-primary fw-semibold"
          onClick={() => (window.location.href = "/")}
        >
          Volver al inicio
        </button>
      </div>
    );
  }

  return (
    <div className="text-center position-relative">
      {/* Overlay de carga */}
      {loading && (
        <div
          className="position-absolute top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
          style={{
            background: "rgba(255,255,255,0.65)",
            backdropFilter: "blur(4px)",
            borderRadius: "1rem",
            zIndex: 10,
          }}
        >
          <div className="text-center">
            <div
              className="spinner-border text-success mb-3"
              style={{ width: "3rem", height: "3rem" }}
            ></div>
            <p className="fw-semibold text-secondary">Conectando con Metamask...</p>
          </div>
        </div>
      )}

      {/* ✅ Botón de conexión */}
      <button
        className="btn btn-success fw-semibold d-inline-flex align-items-center justify-content-center gap-2 px-4 py-2"
        onClick={handleLogin}
        disabled={loading}
        style={{
          fontSize: "0.92rem",
          borderRadius: "0.6rem",
          boxShadow: "0 2px 6px rgba(0, 0, 0, 0.15)",
          whiteSpace: "nowrap",
        }}
      >
        {loading ? (
          <>
            <span className="spinner-border spinner-border-sm me-2"></span>
            Conectando...
          </>
        ) : (
          <>
            <i className="bi bi-wallet2 fs-5"></i>
            Iniciar sesión con Metamask
          </>
        )}
      </button>

      
      {/* 🔸 Botón Salir */}
      <div className="mt-3">
        <button
          className="btn btn-outline-danger fw-semibold"
          onClick={() => (window.location.href = "/")}
          style={{
            borderRadius: "0.6rem",
            fontSize: "0.9rem",
            padding: "6px 18px",
          }}
        >
          <i className="bi bi-box-arrow-left me-2"></i>Salir
        </button>
      </div>

      {/* Error */}
      {error && <div className="alert alert-danger mt-3">{error}</div>}
    </div>
  );
}
