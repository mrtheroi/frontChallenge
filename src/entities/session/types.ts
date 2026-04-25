export type User = {
  id: string
  name: string
  email: string
  phone: string
}

export type AuthSession = {
  token: string
  user: User
}
