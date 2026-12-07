
import { apiRequest } from './api'

export type LoginResponse = {
  access_token: string
  token_type: string
  user: {
    id: string
    name: string
    email: string
    role: string
    is_active: boolean
  }
}

export type CurrentUser = {
  id: string
  name: string
  email: string
  role_id: string
  is_active: boolean
  created_at: string
}

export type LoginCredentials = {
  email: string
  password: string
}

export async function login(
  credentials: LoginCredentials
): Promise<LoginResponse> {
  const response = await apiRequest<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
    requiresAuth: false,
  })

  localStorage.setItem('access_token', response.access_token)

  return response
}

export async function getCurrentUser(): Promise<CurrentUser> {
  return apiRequest<CurrentUser>('/auth/me')
}

export function logout(): void {
  localStorage.removeItem('access_token')
}
