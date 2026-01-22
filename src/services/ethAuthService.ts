import type { ISession, LoginCredentials } from '@/types'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://192.168.100.33:4000'

export const ethAuthService = {
  async login(creds: LoginCredentials): Promise<{ session?: ISession; state?: any } | undefined> {
    try {
      const res = await fetch(`${BASE_URL}/api/auth/verify-user`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({
          walletAddress: creds.payload.walletAddress,
          message: creds.payload.message,
          signature: creds.signature,
        }),
      })

      if (!res.ok) {
        const errorText = await res.text()
        console.error('Login failed:', errorText)
        return undefined
      }

      return res.json()
    } catch (error) {
      console.error('Error in ethAuthService.login:', error)
      return undefined
    }
  },
}
