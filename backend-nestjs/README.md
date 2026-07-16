# Managers Backend with NestJS

NestJS backend for managers to create and manage their coding challenges. Separate
service from the Coders App Express backend but shares the same MongoDB database
(`Manager`, `Challenge` collections). Will be integrated with the managers'
dashboard in Next.js.

## Installation

```bash
npm install
cp .env.example .env
```

## Environment Variables

| Variable      | Description                                   |
|----------------|------------------------------------------------|
| `PORT`         | Port the API listens on (default `4000`)       |
| `MONGODB_URI`  | MongoDB connection string (shared with the Express backend) |
| `JWT_SECRET`   | Secret used to verify tokens issued by the Express backend's login endpoints |

## Running

```bash
npm run start        # production mode
npm run start:dev    # watch mode
npm run build         # compile to dist/
```

## Authentication

Managers authenticate via the Express backend's login endpoints and receive a JWT.
Pass it as a Bearer token on every request to this API:

```
Authorization: Bearer <token>
```

- `JwtAuthGuard` rejects requests with a missing or invalid/expired token (`401`).
- `@Roles('manager')` on `ChallengesController` restricts access to managers only;
  other roles get `403`.
- The token payload must contain `id` and `role`; both are injected into the
  request and exposed to controllers via the `@AuthenticatedUser()` decorator.
- Challenge mutations (`PATCH`, `DELETE`) additionally verify the authenticated
  manager owns the challenge (`403` otherwise).

## API Endpoints

All routes require a valid manager Bearer token.

| Method | Route              | Description                          |
|--------|--------------------|---------------------------------------|
| GET    | `/challenges`       | List all challenges                   |
| GET    | `/challenges/:id`   | Get a challenge by id                 |
| POST   | `/challenges`       | Create a challenge (owned by the authenticated manager) |
| PATCH  | `/challenges/:id`   | Update a challenge (owner only)       |
| DELETE | `/challenges/:id`   | Delete a challenge (owner only)       |

Request bodies for `POST`/`PATCH` are validated with `class-validator` DTOs
(`CreateChallengeDto`, `UpdateChallengeDto`) via a global `ValidationPipe`.

## Architecture

```
src/
  common/
    decorators/   Roles, AuthenticatedUser
    guards/       JwtAuthGuard (authentication + role authorization)
    interfaces/   AuthenticatedUser payload shape
  challenges/
    schemas/      Manager, Challenge Mongoose schemas
    dto/          CreateChallengeDto, UpdateChallengeDto
    challenges.controller.ts
    challenges.service.ts
    challenges.module.ts
```
