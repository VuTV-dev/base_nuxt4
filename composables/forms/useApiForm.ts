import { useForm } from 'vee-validate'
import { applyValidationErrorsToForm } from '~/utils/apiValidation'

export type UseApiFormOptions<TValues extends Record<string, any>> = {
  /** VeeValidate schema (e.g. `toTypedSchema(z.object(...))`) */
  validationSchema: any
  initialValues: Partial<TValues>

  /** Called only when client-side validation passes */
  submit: (values: TValues) => Promise<void>

  /** Optional: map backend field keys -> form field names */
  mapBackendField?: (field: string) => string

  /** Optional generic API error message for non-422 errors */
  defaultErrorMessage?: string
}

/**
 * Base helper: vee-validate form + backend 422 validation -> show under fields.
 *
 * Usage:
 * - Provide `validationSchema` + `initialValues`
 * - Use returned `onSubmit` on `<form @submit.prevent>`
 * - Render errors via `errors.<field>`
 */
export function useApiForm<TValues extends Record<string, any>>(options: UseApiFormOptions<TValues>) {
  const apiError = ref<string | null>(null)

  const { handleSubmit, setErrors, errors, isSubmitting } = useForm<TValues>({
    validationSchema: options.validationSchema,
    initialValues: options.initialValues as any
  })

  const onSubmit = handleSubmit(async (values) => {
    apiError.value = null

    try {
      await options.submit(values)
    } catch (e: any) {
      // Map 422 field errors into vee-validate
      const applied = applyValidationErrorsToForm(e, (flat) => {
        if (!options.mapBackendField) return setErrors(flat as any)

        const mapped: Record<string, string> = {}
        for (const [key, message] of Object.entries(flat)) {
          mapped[options.mapBackendField(key)] = message
        }
        setErrors(mapped as any)
      })

      if (!applied) {
        apiError.value = e?.message ?? options.defaultErrorMessage ?? '送信に失敗しました'
      }
    }
  })

  return {
    apiError,
    errors,
    isSubmitting,
    onSubmit,
    setErrors
  }
}
