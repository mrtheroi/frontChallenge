# Notification Challenge — Frontend

Frontend del _Notification System Challenge_. Consume un backend Laravel JSON:API (Sanctum auth) y
expone dos vistas:

1. **Login** con Sanctum token persistido.
2. **Dashboard**: botón para enviar un mensaje (abre un modal con el formulario) + listado de
   notificaciones con filtros, paginación y polling cada 5s.

> El backend correspondiente vive en un repo separado y debe estar accesible en la URL configurada
> en `VITE_API_URL` (ver _Setup_).

## Stack

- React 19 + Vite 7 + TypeScript strict
- TanStack **Query** (server state) + **Router** (file-based, type-safe) + **Form** (formularios)
- Zustand para la sesión (token + user persistidos en `localStorage`)
- Tailwind v4 + shadcn/ui
- Vitest + React Testing Library + MSW para tests
- Feature-Sliced Design (FSD) como arquitectura de carpetas

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

El servidor corre en `http://127.0.0.1:5173`. **El backend tiene que estar arriba** en la URL que
definas en `VITE_API_URL` — por defecto `http://127.0.0.1:8000/api/v1`.

Si lo corrés contra otra URL/puerto, ajustá `.env.local` antes de `npm run dev`.

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Vite dev server con HMR |
| `npm run build` | TypeScript build + Vite production bundle en `dist/` |
| `npm run preview` | Preview del build |
| `npm test` | Corre Vitest una vez |
| `npm run test:watch` | Vitest en watch mode |
| `npm run test:ui` | Vitest UI |
| `npm run typecheck` | `tsc --noEmit` sobre todo el proyecto |
| `npm run lint` | ESLint con `--max-warnings 0` |
| `npm run format` | Prettier sobre todos los archivos |

## Arquitectura FSD

```
src/
├── app/                    # bootstrap: providers, router, styles, main
├── pages/                  # páginas (composición)
│   ├── login/
│   └── dashboard/
├── widgets/                # bloques UI grandes reusables
│   ├── app-header/
│   └── notification-logs-table/
├── features/               # unidades de funcionalidad con UI + estado
│   ├── auth/{login-form,logout-button}/
│   ├── send-message/
│   └── filter-logs/
├── entities/               # dominio: tipos, stores, queries de dominio
│   ├── session/            # Zustand store + tipos User
│   ├── message/
│   ├── notification-log/   # query GET /notification-logs
│   ├── category/           # enum sports/finance/movies
│   └── channel/            # enum sms/email/push
└── shared/                 # reusable sin conocimiento del dominio
    ├── api/                # fetch wrapper + JSON:API types + error class
    ├── config/             # env typed
    ├── lib/                # cn, uuid
    └── ui/                 # shadcn components
```

**Reglas de import (estrictas)**:
- `shared/` no importa hacia arriba.
- `entities/` → `shared/`.
- `features/` → `entities/` + `shared/`.
- `widgets/` → `features/` + `entities/` + `shared/`.
- `pages/` → todo lo de abajo.
- `app/` → `pages/` + abajo.

Cada slice expone su API via `index.ts`; no se importa por path profundo.

## Flujo

```
/                   → redirect según token: /login o /dashboard
/login              → LoginForm (TanStack Form)
                      POST /api/v1/auth/login → Zustand persist → /dashboard
/dashboard          → AppHeader + SendMessageForm + NotificationLogsTable
                      - POST /messages con Idempotency-Key: crypto.randomUUID()
                      - GET /notification-logs con polling cada 5s + filtros + paginación
logout (botón)      → POST /auth/logout (204) → clear store → /login
```

Un 401 en cualquier request limpia el store y redirige a `/login`.

## Integración con el backend

Configurá `.env.local`:

```
VITE_API_URL=http://127.0.0.1:8000/api/v1
```

Todos los requests agregan automáticamente:
- `Accept: application/vnd.api+json`
- `Content-Type: application/vnd.api+json` (en POST/PUT)
- `Authorization: Bearer <token>` (si hay sesión)
- `Idempotency-Key: <uuid fresh>` (solo en `POST /messages`)

Errores del back en formato `{ errors: [{ status, code, title, detail }] }` se parsean a una clase
`HttpError` tipada (ver `src/shared/api/http-error.ts`).

## Credenciales de los 8 users seedeados

Password: **`password`** en todos.

| Email | Categorías | Canales |
|---|---|---|
| `ana.martinez@example.com` | Sports | SMS |
| `bruno.alvarez@example.com` | Sports, Finance | Email, Push |
| `clara.dominguez@example.com` | Movies | SMS, Email |
| `diego.rivas@example.com` | Finance | Push |
| `elena.paredes@example.com` | Sports, Finance, Movies | SMS, Email, Push |
| `franco.ibanez@example.com` | Sports, Movies | Email |
| `gabriela.rossi@example.com` | Finance, Movies | SMS, Push |
| `hugo.salinas@example.com` | Sports | Email |

Elena es ideal para probar el fan-out máximo.

## Testing

Ejecutá `npm test`. Cobertura actual:

- `shared/api/http` — auth header, JSON:API error parsing, 401 callback, query param building
- `shared/lib/uuid` — formato UUID v4, unicidad
- `entities/session/session-store` — persist/clear, localStorage key
- `features/auth/login-form` — validación, submit 201 + persist, submit 401
- `features/send-message/SendMessageForm` — validación, Idempotency-Key fresh por submit, reset
- `widgets/notification-logs-table` — render, filtros, empty state, pagination

MSW interceptea todos los fetchs en tests; nunca se hitea al backend real.

## Patrones clave

### Cliente HTTP desacoplado del store

`shared/api/http.ts` no importa Zustand — recibe el token vía callback en `configureHttp()`, que el
`QueryProvider` cablea una sola vez al montar. Así los tests pueden inyectar su propio token sin
depender de localStorage.

### Idempotency-Key en cada submit

`useSendMessageMutation` genera un `crypto.randomUUID()` **antes de cada POST**, así un doble click
no duplica mensajes — el backend devuelve el replay cacheado.

### Polling con `keepPreviousData`

La tabla refresca cada 5s con `refetchInterval`. Cuando cambiás de página, el data anterior queda
visible hasta que llegue el nuevo (mejor UX que un loading spinner).
