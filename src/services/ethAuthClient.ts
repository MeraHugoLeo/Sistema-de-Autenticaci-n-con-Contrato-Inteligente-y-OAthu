import { addMinutes, isAfter, isBefore } from 'date-fns'

export class ETHAuthClient {
  private walletAddress: string | null = null
  private applicationTokenId: number | null = null

  isWalletAvailable(): boolean {
    // Verifica proveedor EIP-1193 (ej. MetaMask)
    return typeof (window as any).ethereum !== 'undefined'
  }

  async connectWallet(): Promise<boolean> {
    const eth = (window as any).ethereum
    if (!eth) return false
    try {
      const accounts = await eth.request({ method: 'eth_requestAccounts' })
      this.walletAddress = accounts?.[0] ?? null
      return !!this.walletAddress
    } catch {
      return false
    }
  }

  async getApplicationTokenId(): Promise<number | null> {
    // En real, consulta contrato para obtener tokenId por app + wallet
    return this.applicationTokenId
  }

  async linkApplication(): Promise<void> {
    // En real, invoca al contrato para vincular y mintear tokenId
    this.applicationTokenId = 1
  }

  async generateSignedToken(applicationTokenId: number, state?: any): Promise<{
    applicationTokenId: number
    payload: any
    signature: string
  }> {
    if (!this.walletAddress) throw new Error('Wallet no conectada')
    const iat = new Date()
    const exp = addMinutes(iat, 5) // TTL recomendado (5 min)

    const payload = {
      sub: this.walletAddress,
      iat: iat.toISOString(),
      exp: exp.toISOString(),
      app_tid: applicationTokenId,
      state
    }

    const msg = JSON.stringify(payload)
    const eth = (window as any).ethereum
    const signature = await eth.request({
      method: 'personal_sign',
      params: [msg, this.walletAddress]
    })
    return { applicationTokenId, payload, signature }
  }

  static isTokenFresh(issuedAtISO: string): boolean {
    const iat = new Date(issuedAtISO)
    const MAX_MINUTES = 5
    // Simple check: emitido en el pasado y no demasiado antiguo
    return (isBefore(iat, new Date()) && isAfter(addMinutes(new Date(), MAX_MINUTES), iat))
  }
}
