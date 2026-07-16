# NestJS and Next.js Integration

Manager dashboard: Next.js frontend, authenticating through an Express API and
managing challenges through a NestJS API.

## Architecture

```
frontend (Next.js, :8080)
  ├─ app/api/auth/signup, signin, logout  → Express API (:3010)   [Axios]
  └─ lib/actions.ts (Server Actions)      → NestJS API (:4000)    [Axios, Bearer token]

backend-express (:3010)         backend-nestjs (:4000)
  POST /api/auth/register         GET/POST    /challenges
  POST /api/auth/login            GET/PATCH/DELETE /challenges/:id
  (issues JWT)                    (verifies JWT, scopes writes to the owning manager)

MongoDB (:27017) — two logical databases, one per backend
```

Both backends share the same `JWT_SECRET`, so a token issued by Express is
accepted by NestJS's guard. Express signs the token with `{ sub, id, role }`;
NestJS's `JwtAuthGuard` reads `payload.id`.

## Ports

| Service         | Port  |
|------------------|-------|
| frontend (Next.js) | 8080 |
| backend-express    | 3010 |
| backend-nestjs     | 4000 |
| MongoDB            | 27017 |

Ports 3000/3001 were already in use locally by unrelated containers, so the
Express backend here runs on 3010 — change `PORT` in `backend-express/.env`
and `EXPRESS_API_URL` in `frontend/.env.local` together if you need it back
on 3000.

## Environment variables

**backend-express/.env**
```
PORT=3010
MONGO_URI=mongodb://localhost:27017/nestjs_nextjs_integration
JWT_SECRET=change_this_secret
JWT_EXPIRES_IN=7d
```

**backend-nestjs/.env**
```
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/coders_app
JWT_SECRET=change_this_secret
```

**frontend/.env.local**
```
EXPRESS_API_URL=http://localhost:3010/api
NESTJS_API_URL=http://localhost:4000
```

`JWT_SECRET` must match between the two backends.

## Startup order

1. MongoDB must be reachable at `mongodb://localhost:27017` (a local `mongod`
   or a container — one was already running on this machine).
2. `cd backend-express && npm install && npm start`
3. `cd backend-nestjs && npm install && npm run start:dev`
4. `cd frontend && npm install && npm run dev` → http://localhost:8080

## Authentication flow

1. **Signup** — `/sign-up` form → `POST /api/auth/signup` (Next.js route) →
   Axios → Express `POST /api/auth/register` with `role: "manager"`. On
   success, redirects to `/sign-in`.
2. **Signin** — `/sign-in` form → `POST /api/auth/signin` → Axios → Express
   `POST /api/auth/login`. The route sets an `httpOnly` cookie (`token`) on
   the response and returns `{ token, user }` in the body; the client
   dispatches that into the Redux `auth` slice and redirects to
   `/dashboard/challenges`.
3. Subsequent challenge requests (Server Actions in `lib/actions.ts`) read the
   `token` cookie server-side (`next/headers`) and forward it as
   `Authorization: Bearer <token>` to NestJS.
4. **Logout** — `POST /api/auth/logout` clears the cookie; Redux is reset via
   `dispatch(logout())`.

## Challenges API mapping

The frontend's challenge form uses a flat shape (`level`, `functionName`,
`starterCode`, `tests[]`) inherited from the previous json-server version.
NestJS's DTO is nested (`difficulty`, `code.snippets[]`, `testCases[]`).
`frontend/lib/actions.ts` maps between the two shapes in one place
(`toNestPayload` / `fromNestChallenge`) so the UI components didn't need to
change.

| Frontend field           | NestJS field                              |
|---------------------------|--------------------------------------------|
| `level` (easy/medium/hard) | `difficulty` (Easy/Moderate/Hard)          |
| `functionName`, `starterCode`, `language` | `code.functionName`, `code.snippets[0]` |
| `tests[]` (`type,name,value,output,weight`) | `testCases[]` (`inputs[],expectedOutput,weight`) |

All challenge writes are scoped server-side to the authenticated manager
(NestJS `assertOwner`), so editing/deleting someone else's challenge is
rejected with 403.
