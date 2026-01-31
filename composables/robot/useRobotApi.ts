import type { ApiResponse } from '~/types/api/common'
import type { Paginated, Robot, RobotUpsertRequest } from '~/types/api/robot'

export function useRobotApi() {
  const { $apiFetch } = useNuxtApp()

  const search = async (payload: Record<string, any> = {}) => {
    const res = await $apiFetch<ApiResponse<Paginated<Robot>>>('/api/admin/robots/search', {
      method: 'POST',
      query: payload
    })
    if (!('success' in res) || res.success !== true) throw res
    return res.data
  }

  const getDetail = async (id: string | number) => {
    const res = await $apiFetch<ApiResponse<Robot>>(`/api/admin/robots/${id}`)
    if (!('success' in res) || res.success !== true) throw res
    return res.data
  }

  const create = async (payload: RobotUpsertRequest) => {
    const res = await $apiFetch<ApiResponse<Robot>>('/api/admin/robots', {
      method: 'POST',
      body: payload
    })
    if (!('success' in res) || res.success !== true) throw res
    return res.data
  }

  const update = async (id: string | number, payload: RobotUpsertRequest) => {
    const res = await $apiFetch<ApiResponse<Robot>>(`/api/admin/robots/${id}`, {
      method: 'PUT',
      body: payload
    })
    if (!('success' in res) || res.success !== true) throw res
    return res.data
  }

  const remove = async (id: string | number) => {
    const res = await $apiFetch<ApiResponse<null>>(`/api/admin/robots/${id}`, {
      method: 'DELETE'
    })
    if (!('success' in res) || res.success !== true) throw res
    return res.data
  }

  return { search, getDetail, create, update, remove }
}
