import React, { useEffect, useState } from "react";
import { ethers } from "ethers";

export default function Dashboard({ session }: { session: any }) {
  const [userData, setUserData] = useState<any>(null);
  const INFURA_URL = import.meta.env.VITE_INFURA_URL;
  const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;

  useEffect(() => {
    const loadBlockchainData = async () => {
      try {
        const provider = new ethers.JsonRpcProvider(INFURA_URL);
        const contract = new ethers.Contract(
          CONTRACT_ADDRESS,
          [
            "function getUser(address _wallet) view returns (string memory email, uint256 registeredAt, bool isRegistered)"
          ],
          provider
        );

        const result = await contract.getUser(session.session.walletAddress);
        const registeredAt = new Date(Number(result[1]) * 1000).toLocaleString("es-EC");

        setUserData({
          email: result[0],
          registeredAt,
          isRegistered: result[2],
        });
      } catch (err) {
        console.error("Error leyendo Blockchain:", err);
      }
    };

    loadBlockchainData();
  }, [session]);

  return (
    <div className="card shadow-lg border-0 rounded-4">
      <div className="card-body text-center">
        <img src="/unesum.png" alt="UNESUM" style={{ width: "160px" }} className="mb-3" />
        <h3 className="fw-bold text-success">Bienvenido</h3>

        <div className="alert alert-success mt-4 text-start">
          <strong>✅ Sesión iniciada en Metamask</strong>
          <div className="small mt-2">
            <p><b>Usuario:</b> {session.session.email}</p>
            <p><b>Wallet:</b> {session.session.walletAddress}</p>
            <p><b>Emitido:</b> {session.session.issuedAt}</p>
            <p><b>Expira:</b> {session.session.expiresAt}</p>
          </div>
        </div>

        {userData ? (
          <div className="alert alert-info text-start">
            <strong>🪙 Registro en Blockchain</strong>
            <div className="small mt-2">
              <p><b>Email:</b> {userData.email}</p>
              <p><b>Registrado el:</b> {userData.registeredAt}</p>
              <p><b>Activo:</b> {userData.isRegistered ? "Sí ✅" : "No ❌"}</p>
            </div>
          </div>
        ) : (
          <p className="text-muted mt-3">Cargando datos desde la blockchain...</p>
        )}

        <button className="btn btn-danger mt-3" onClick={() => window.location.reload()}>
          Cerrar sesión
        </button>

        <button

        className="btn btn-primary mt-3 px-4"
          onClick={() => (window.location.href = "/institucional")}
        >
          <i className="bi bi-building me-2"></i>Ingresar al sistema institucional
        </button>

      </div>
    </div>
  );
}
