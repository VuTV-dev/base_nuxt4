import { defineStore } from 'pinia'
import { computed } from 'vue'
import { useCookie } from 'nuxt/app'

import type {
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  ResetPasswordRequest
} from '~/types/api/auth'
import type { ApiResponse } from '~/types/api/common'

export const useAuth = defineStore('useAuth', () => {
  const { $apiFetch } = useNuxtApp()

  const tokenCookie = useCookie<string | null>('auth_token', {
    sameSite: 'lax',
    secure: false
  })

  const token = computed(() => tokenCookie.value)
  const isAuthenticated = computed(() => Boolean(tokenCookie.value))

  const setToken = (value: string | null) => {
    tokenCookie.value = value
  }

  const logout = () => {
    setToken(null)
  }

  const login = async (payload: LoginRequest) => {
    const res = await $apiFetch<ApiResponse<LoginResponse>>('/api/admin/auth/login', {
      method: 'POST',
      body: payload
    })

    if (!('success' in res) || res.success !== true) throw res

    setToken(res.data.token ?? null)
    return res.data
  }

  const register = async (payload: RegisterRequest) => {
    const res = await $apiFetch<ApiResponse<LoginResponse>>('/api/admin/auth/register', {
      method: 'POST',
      body: payload
    })

    if (!('success' in res) || res.success !== true) throw res

    setToken(res.data.token ?? null)
    return res.data
  }

  const forgotPassword = async (payload: ForgotPasswordRequest) => {
    const res = await $apiFetch<ApiResponse<null>>('/api/admin/auth/forgot-pass', {
      method: 'POST',
      body: payload
    })
    if (!('success' in res) || res.success !== true) throw res
    return res
  }

  const resetPassword = async (payload: ResetPasswordRequest) => {
    const res = await $apiFetch<ApiResponse<null>>('/api/admin/auth/reset-pass', {
      method: 'POST',
      body: payload
    })
    if (!('success' in res) || res.success !== true) throw res
    return res
  }

  const changePassword = async (payload: ChangePasswordRequest) => {
    const res = await $apiFetch<ApiResponse<null>>('/api/admin/auth/change-pass', {
      method: 'POST',
      body: payload
    })
    if (!('success' in res) || res.success !== true) throw res
    return res
  }

  const apiLogout = async () => {
    try {
      await $apiFetch<ApiResponse<null>>('/api/admin/auth/logout', {
        method: 'POST'
      })
    } finally {
      logout()
    }
  }

  return {
    token,
    isAuthenticated,
    setToken,
    logout
    ,
    login,
    register,
    forgotPassword,
    resetPassword,
    changePassword,
    apiLogout
  }
})
