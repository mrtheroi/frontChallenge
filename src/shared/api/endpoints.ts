export const endpoints = {
  auth: {
    login: '/auth/login',
    me: '/auth/me',
    logout: '/auth/logout',
  },
  messages: '/messages',
  notificationLogs: '/notification-logs',
} as const
