import type { ForgotPasswordRequest } from '~/types/api/auth'
import { isApiValidationError } from '~/utils/apiValidation'

export function useAuthForgotPasswordForm() {
  const auth = useAuth()

  const apiError = ref<string | null>(null)
  const successMessage = ref<string | null>(null)

  const isSubmitting = ref(false)

  const onSubmit = async (values: ForgotPasswordRequest) => {
    apiError.value = null
    successMessage.value = null

    try {
      isSubmitting.value = true
      await auth.forgotPassword(values)
      successMessage.value = 'パスワードリセットのメールを送信しました（メールをご確認ください）'
    } catch (e: any) {
      if (isApiValidationError(e)) throw e
      apiError.value = e?.message ?? '送信に失敗しました'
      throw e
    } finally {
      isSubmitting.value = false
    }
  }

  return {
    apiError,
    successMessage,
    isSubmitting,
    onSubmit
  }
}
