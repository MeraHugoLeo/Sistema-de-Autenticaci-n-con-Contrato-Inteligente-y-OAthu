export interface ISession {
  userId: string
  email?: string
  name?: string
  walletAddress: string
  issuedAt: string
  expiresAt: string
}

export interface LoginCredentials {
  applicationTokenId?: number  // opcional si no lo usas
  payload: {
    walletAddress: string
    message: string
  }
  signature: string
}

