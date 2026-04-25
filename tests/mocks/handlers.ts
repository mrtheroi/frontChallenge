import { http, HttpResponse } from 'msw'

const API = 'http://127.0.0.1:8000/api/v1'

export const handlers = [
  // Placeholder root handler — se reemplaza por tests específicos via server.use(...)
  http.get(`${API}/auth/me`, () => HttpResponse.json({ data: null }, { status: 401 })),
]
