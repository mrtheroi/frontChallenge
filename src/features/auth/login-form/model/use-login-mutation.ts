import { useMutation } from '@tanstack/react-query'

import { useSessionStore } from '@/entities/session'
import type { User } from '@/entities/session'
import { endpoints, http } from '@/shared/api'
import type { JsonApiResponse } from '@/shared/api'

export type LoginInput = {
  email: string
  password: string
  deviceName?: string
}

type LoginAttributes = {
  token: string
  token_type: string
  user: User
}

export function useLoginMutation() {
  const setSession = useSessionStore((state) => state.setSession)

  return useMutation({
    mutationKey: ['auth', 'login'],
    mutationFn: async (input: LoginInput) => {
      const response = await http.post<JsonApiResponse<LoginAttributes>>(endpoints.auth.login, {
        data: {
          type: 'auth',
          attributes: {
            email: input.email.trim().toLowerCase(),
            password: input.password,
            device_name: input.deviceName ?? 'web',
          },
        },
      })

      const { token, user } = response.data.attributes
      setSession({ token, user })
      return response
    },
  })
}
