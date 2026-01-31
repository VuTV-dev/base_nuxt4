import type { RegisterRequest } from '~/types/api/auth'
import { isApiValidationError } from '~/utils/apiValidation'

export function useAuthRegisterForm() {
  const auth = useAuth()

  const apiError = ref<string | null>(null)

  const isSubmitting = ref(false)

  const onSubmit = async (values: RegisterRequest) => {
    apiError.value = null
    try {
      isSubmitting.value = true
      await auth.register(values)
      await navigateTo('/admin')
    } catch (e: any) {
      if (isApiValidationError(e)) throw e
      apiError.value = e?.message ?? '登録に失敗しました'
      throw e
    } finally {
      isSubmitting.value = false
    }
  }

  return {
    apiError,
    isSubmitting,
    onSubmit
  }
}
