export type Robot = {
  id: number
  name: string
  type: string
  serial_number: string
  status: number
  created_at?: string
  updated_at?: string
}

export type RobotUpsertRequest = {
  name: string
  type: string
  serial_number: string
  status: number
}

export type Paginated<T> = {
  data: T[]
  current_page?: number
  per_page?: number
  last_page?: number
  total?: number
}
