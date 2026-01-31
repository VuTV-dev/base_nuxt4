export type LoginRequest = {
  email: string
  password: string
}

export type LoginResponse = {
  token: string | null
  user?: unknown
}

export type RegisterRequest = {
  name?: string
  email: string
  password: string
  password_confirmation: string
}

export type ForgotPasswordRequest = {
  email: string
}

export type ResetPasswordRequest = {
  email: string
  token: string
  password: string
  password_confirmation: string
}

export type ChangePasswordRequest = {
  current_password: string
  password: string
  password_confirmation: string
}
