import { useCookie } from 'nuxt/app'
import { ApiValidationError } from './apiValidation'

export type ApiError = {
  success?: false
  message?: string
  errors?: Record<string, string[]>
}

export function getCommonFetchOptions(setErrors?: (errors: Record<string, string[]>) => void) {
  const token = useCookie<string | null>('auth_token')

  return {
    onRequest({ options }: { options: any }) {
      if (!token.value) return
      options.headers = {
        ...(options.headers || {}),
        Authorization: `Bearer ${token.value}`
      }
    },

    onResponse({ response }: { response: any }) {
      const nextToken = response?._data?.data?.token ?? response?._data?.token
      if (typeof nextToken === 'string' && nextToken.length > 0) {
        token.value = nextToken
      }
    },

    onResponseError({ response }: { response: any }) {
      const status = response?.status
      const errors = response?._data?.errors

      if (status === 422 && errors) {
        if (setErrors) setErrors(errors as Record<string, string[]>)
        throw new ApiValidationError(response?._data?.message ?? 'Validation failed', errors as Record<string, string[]>, response?._data)
      }
    }
  }
}
