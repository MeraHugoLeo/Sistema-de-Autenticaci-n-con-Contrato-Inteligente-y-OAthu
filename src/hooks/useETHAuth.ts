import { useState } from "react";
import { ethers } from "ethers";
import { ethAuthService } from "@/services/ethAuthService";
import type { LoginCredentials } from "@/types";

export const useETHAuth = () => {
  const [loading, setLoading] = useState(false);

  const loginWithMetamask = async () => {
    try {
      setLoading(true);

      if (!window.ethereum) throw new Error("MetaMask no está instalado.");

      // Solicita conexión de MetaMask
      const accounts: string[] = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      if (!accounts?.length) throw new Error("No hay cuentas conectadas en MetaMask.");

      const walletAddress = ethers.getAddress(accounts[0]);
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();

      // Mensaje idéntico al backend
      const message = `Iniciar sesión en UNESUM con wallet: ${walletAddress}`.trim();

      // Firma el mensaje
      const signature = await signer.signMessage(message);

      console.log("🟢 Wallet:", walletAddress);
      console.log("🟢 Mensaje firmado:", message);
      console.log("🟢 Firma generada:", signature);

      // Credenciales según tu interfaz LoginCredentials
      const creds: LoginCredentials = {
        applicationTokenId: 1,
        payload: { walletAddress, message },
        signature,
      };

      // Envía al backend
      const result = await ethAuthService.login(creds);

      if (result) {
        console.log("✅ Sesión iniciada correctamente:", result);
        return result;
      } else {
        console.error("⚠️ Firma no válida o error en el backend.");
      }
    } catch (err) {
      console.error("❌ Error en loginWithMetamask:", err);
    } finally {
      setLoading(false);
    }
  };

  return { loginWithMetamask, loading };
};
