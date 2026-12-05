import type { AuthPayload, StaffUser } from '../types/api'
import { apiRequest } from './http'
import { clearSession, writeSession } from './session'

export async function loginStaff(email: string, password: string): Promise<AuthPayload> {
  const data = await apiRequest<AuthPayload>('/auth/login', {
    method: 'POST',
    auth: false,
    body: { email: email.trim().toLowerCase(), password },
  })
  writeSession(data)
  return data
}

export async function logoutStaff(refreshToken?: string) {
  try {
    await apiRequest('/auth/logout', {
      method: 'POST',
      auth: false,
      body: { refreshToken },
    })
  } finally {
    clearSession()
  }
}

export async function fetchStaffProfile(): Promise<StaffUser> {
  return apiRequest<StaffUser>('/auth/me')
}
