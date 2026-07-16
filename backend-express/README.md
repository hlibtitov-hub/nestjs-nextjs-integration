# Express Services

Node/Express + MongoDB API implementing challenge creation/listing, grading (via the external code runner), leaderboard, system statistics, and profile management.

## Setup

```bash
npm install
cp .env.example .env   # edit MONGO_URI / JWT_SECRET as needed
npm start
```

Requires a running MongoDB instance reachable at `MONGO_URI`.

## Auth

Minimal register/login is included since the assignment builds on an existing auth layer that isn't part of this spec:

- `POST /api/auth/register` `{ name, email, password, role: "coder"|"manager" }`
- `POST /api/auth/login` `{ email, password }` → `{ token }`

Send `Authorization: Bearer <token>` on all other routes.

## Endpoints

- `POST /api/challenges` (manager) - create a challenge
- `GET /api/challenges` / `GET /api/challenges/:id` - list/get (role-aware visibility, `solution_rate`, per-coder `status`)
- `GET /api/categories` - distinct challenge categories
- `POST /api/submissions` (coder) - grade a submission via the external code runner
- `GET /api/leaderboard`, `GET /api/leaderboard/top/:k` (coder)
- `GET /api/stats/solved-challenges`, `GET /api/stats/trending-categories`, `GET /api/stats/heatmap`
- `GET /api/profile`, `PATCH /api/profile` (name/email only - avatar upload is out of scope per the spec)
