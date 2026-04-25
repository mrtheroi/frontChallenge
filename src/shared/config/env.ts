const API_URL = import.meta.env.VITE_API_URL

if (!API_URL) {
  throw new Error('VITE_API_URL is required. Define it in .env.local')
}

export const env = {
  apiUrl: API_URL,
} as const
