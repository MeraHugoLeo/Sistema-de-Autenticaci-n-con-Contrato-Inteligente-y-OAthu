import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { Home } from "./pages/Home";
import { Register } from "./components/Register";
import { ethers } from "ethers";
import Institucional from "./pages/Institucional";


export default function App() {
  const [session, setSession] = useState<any>(null);
  const [userData, setUserData] = useState<any>(null);
  const [loadingBlockchain, setLoadingBlockchain] = useState(false);
  const [txMessage, setTxMessage] = useState<string | null>(null);

  const INFURA_URL = import.meta.env.VITE_INFURA_URL;
  const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;
  const API_URL = import.meta.env.VITE_API_URL || "http://192.168.100.33:4000";

  const navigate = useNavigate();

  // ✅ Mantener sesión
  useEffect(() => {
    const saved = localStorage.getItem("unesum_session");
    if (saved) setSession(JSON.parse(saved));
  }, []);

  useEffect(() => {
    if (session) {
      localStorage.setItem("unesum_session", JSON.stringify(session));
    } else {
      localStorage.removeItem("unesum_session");
    }
  }, [session]);

  // ✅ Cargar datos desde Blockchain
  useEffect(() => {
    const loadData = async () => {
      if (!session?.session?.walletAddress) return;
      setLoadingBlockchain(true);

      try {
        const provider = new ethers.JsonRpcProvider(INFURA_URL);
        const contract = new ethers.Contract(
          CONTRACT_ADDRESS,
          [
            "function getUser(address _wallet) view returns (string memory email, uint256 registeredAt, bool isRegistered)",
          ],
          provider
        );

        const result = await contract.getUser(session.session.walletAddress);
        const registeredAt = new Date(Number(result[1]) * 1000).toLocaleString("es-EC");

        setUserData({
          email: result[0],
          registeredAt,
          isRegistered: result[2],
          txHash: session?.session?.txHash || null,
        });
      } catch (error) {
        console.error("⚠️ Error leyendo Blockchain:", error);
        setUserData(null);
      } finally {
        setLoadingBlockchain(false);
      }
    };

    loadData();
  }, [session]);

  const handleRegisterOnBlockchain = async () => {
    if (!session?.session?.walletAddress || !session?.session?.email) return;

    try {
      setTxMessage("Registrando wallet en blockchain...");
      const response = await fetch(`${API_URL}/api/auth/register-wallet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          walletAddress: session.session.walletAddress,
          email: session.session.email,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Error en el registro");

      setTxMessage(`✅ Wallet registrada correctamente. TX Hash: ${data.txHash}`);
      setTimeout(() => window.location.reload(), 2000);
    } catch (err: any) {
      console.error(err);
      setTxMessage(`❌ Error: ${err.message}`);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("unesum_session");
    setSession(null);
    setUserData(null);
    navigate("/");
  };

  // ✅ Dashboard del usuario logueado
  const Dashboard = () => (
    <div className="container py-5 position-relative">
      <div className="row justify-content-center">
        <div className="col-12 col-lg-10">
          <div className="card shadow-lg border-0 rounded-4 p-4 position-relative">
            
            {/* 🔹 Botón Cerrar sesión (parte superior derecha) */}
            <button
              className="btn btn-outline-danger position-absolute top-0 end-0 m-3"
              onClick={handleLogout}
              style={{ borderRadius: "0.5rem" }}
            >
              <i className="bi bi-box-arrow-right me-2"></i> Cerrar sesión
            </button>

            <div className="card-body text-center mt-3">
              <img src="/unesum.png" alt="Logo UNESUM" className="mb-4" style={{ width: "160px" }} />
              <h2 className="text-success mb-4">Bienvenido</h2>

              <div className="row g-3 text-start">
                <div className="col-md-6">
                  <div className="alert alert-success rounded-4 shadow-sm">
                    <h5 className="fw-bold mb-2">✅ Sesión iniciada</h5>
                    <div className="small">
                      <p><b>Usuario:</b> {session.session.email}</p>
                      <p><b>Wallet:</b> {session.session.walletAddress}</p>
                      <p><b>Emitido:</b> {session.session.issuedAt}</p>
                      <p><b>Expira:</b> {session.session.expiresAt}</p>
                    </div>
                  </div>
                </div>

                <div className="col-md-6">
                  {loadingBlockchain ? (
                    <div className="text-center mt-4">
                      <div className="spinner-border text-success mb-2" />
                      <p className="text-muted">Cargando datos desde Blockchain...</p>
                    </div>
                  ) : userData ? (
                    <div
                      className={`alert ${
                        userData.isRegistered ? "alert-success" : "alert-warning"
                      } rounded-4 shadow-sm`}
                    >
                      <div className="d-flex align-items-center mb-2">
                        <span className="me-2" style={{ fontSize: "1.5rem" }}>🔗</span>
                        <h5 className="fw-bold mb-0">
                          {userData.isRegistered ? "Conectado a Blockchain" : "No registrado aún"}
                        </h5>
                      </div>

                      <div className="small mt-2">
                        <p><b>Email on-chain:</b> {userData.email}</p>
                        <p><b>Registrado el:</b> {userData.registeredAt}</p>
                      </div>

                      {!userData.isRegistered && (
                        <button
                          onClick={handleRegisterOnBlockchain}
                          className="btn btn-outline-success btn-sm mt-2"
                        >
                          Registrar en Blockchain
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="alert alert-secondary">Sin conexión a Blockchain</div>
                  )}
                </div>
              </div>

              {txMessage && <div className="alert alert-info mt-3">{txMessage}</div>}

              {/* 🔹 Botón centrado para ingresar al sistema institucional */}
              <div className="mt-5 d-flex justify-content-center">
                <button
                  className="btn btn-primary px-4 py-2 fw-semibold"
                  onClick={() => (window.location.href = "/institucional")}
                  style={{
                    borderRadius: "0.6rem",
                    minWidth: "260px",
                    boxShadow: "0 3px 8px rgba(0,0,0,0.15)",
                  }}
                >
                  <i className="bi bi-building me-2"></i> Ingresar al sistema institucional
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // ✅ Rutas principales
  return (
    <Routes>
      <Route path="/" element={!session ? <Home onSession={setSession} /> : <Dashboard />} />
      <Route path="/register" element={<Register onRegister={() => navigate("/")} />} />
      <Route path="/institucional" element={<Institucional />} />
      <Route path="*" element={<Navigate to="/" replace />} />
      
    </Routes>
  );
}
