import { describe, expect, it, vi } from 'vitest'
import {
  ApiValidationError,
  applyValidationErrorsToForm,
  extractValidationErrors,
  flattenValidationErrors,
  isApiValidationError
} from '~/utils/apiValidation'

describe('utils/apiValidation', () => {
  it('isApiValidationError detects ApiValidationError', () => {
    const err = new ApiValidationError('Validation failed', { name: ['Required'] })
    expect(isApiValidationError(err)).toBe(true)
  })

  it('flattenValidationErrors returns first message per field', () => {
    const flat = flattenValidationErrors({
      name: ['Required', 'Other'],
      email: ['Invalid']
    })

    expect(flat).toEqual({
      name: 'Required',
      email: 'Invalid'
    })
  })

  it('extractValidationErrors supports FetchError-like shape', () => {
    const err = {
      statusCode: 422,
      data: {
        errors: { name: ['Required'] }
      }
    }

    expect(extractValidationErrors(err)).toEqual({ name: ['Required'] })
  })

  it('applyValidationErrorsToForm sets errors and returns true', () => {
    const setErrors = vi.fn()

    const err = {
      statusCode: 422,
      data: {
        errors: { name: ['Required'] }
      }
    }

    const applied = applyValidationErrorsToForm(err, setErrors)

    expect(applied).toBe(true)
    expect(setErrors).toHaveBeenCalledWith({ name: 'Required' })
  })
})
