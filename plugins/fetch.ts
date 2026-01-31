import { getCommonFetchOptions } from '../utils/fetchUtils'

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const baseUrl = config.public.apiBase as string

  const apiFetch = $fetch.create({
    baseURL: baseUrl,
    ...getCommonFetchOptions()
  })

  return {
    provide: {
      apiFetch
    }
  }
})
