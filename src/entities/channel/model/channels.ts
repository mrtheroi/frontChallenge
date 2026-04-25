export const CHANNELS = ['sms', 'email', 'push'] as const

export type Channel = (typeof CHANNELS)[number]

export const CHANNEL_LABELS: Record<Channel, string> = {
  sms: 'SMS',
  email: 'E-Mail',
  push: 'Push Notification',
}

export function isChannel(value: string): value is Channel {
  return (CHANNELS as readonly string[]).includes(value)
}
