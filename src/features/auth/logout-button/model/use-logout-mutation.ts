import { useMutation, useQueryClient } from '@tanstack/react-query'

import { clearSession } from '@/entities/session'
import { endpoints, http, HttpError } from '@/shared/api'

export function useLogoutMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['auth', 'logout'],
    mutationFn: async () => {
      try {
        await http.post(endpoints.auth.logout)
      } catch (error) {
        // 401 → token ya inválido server-side; igualmente limpiamos local.
        if (error instanceof HttpError && error.isUnauthenticated) return
        throw error
      }
    },
    onSettled: () => {
      clearSession()
      queryClient.clear()
    },
  })
}
