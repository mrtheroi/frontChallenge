import { useMutation, useQueryClient } from '@tanstack/react-query'

import type { Category } from '@/entities/category'
import type { DispatchMeta, MessageAttributes } from '@/entities/message'
import { endpoints, http } from '@/shared/api'
import type { JsonApiResponse } from '@/shared/api'
import { uuid } from '@/shared/lib'

export type SendMessageInput = {
  category: Category
  body: string
}

export type SendMessageResult = JsonApiResponse<MessageAttributes> & {
  meta?: DispatchMeta
}

export function useSendMessageMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['messages', 'send'],
    mutationFn: async (input: SendMessageInput) => {
      const idempotencyKey = uuid()

      return http.post<SendMessageResult>(
        endpoints.messages,
        {
          data: {
            type: 'messages',
            attributes: {
              category: input.category,
              body: input.body.trim(),
            },
          },
        },
        {
          headers: {
            'Idempotency-Key': idempotencyKey,
          },
        },
      )
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['notification-logs'] })
    },
  })
}
