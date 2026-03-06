# Mini Task Tracker API

A RESTful Task Tracker backend built with **Node.js + TypeScript + Express + MongoDB + Redis**.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 20 |
| Language | TypeScript 5 |
| Framework | Express 4 |
| Database | MongoDB + Mongoose |
| Cache | Redis (ioredis) |
| Auth | JWT + bcryptjs |
| Validation | Zod |
| Testing | Jest + Supertest |
| Containerization | Docker + docker-compose |

---

## Project Structure

```
src/
├── config/         # DB, Redis, env config
├── controllers/    # Route handlers
├── middleware/     # Auth, validation, error handling
├── models/         # Mongoose schemas
├── routes/         # Express routers
├── services/       # Business logic
├── types/          # Shared TypeScript types
└── utils/          # Response helpers
tests/
├── unit/           # Service-level unit tests
└── integration/    # Full HTTP route tests
```

---

## Local Setup

### Prerequisites

- Node.js 20+
- MongoDB (local or Atlas)
- Redis (local or cloud)

### 1. Clone & install

```bash
git clone <repo-url>
cd task-tracker
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env with your values
```

### 3. Run in development mode

```bash
npm run dev
```

The server starts on `http://localhost:3000`.

---

## Docker Setup (Recommended)

Runs API + MongoDB + Redis together:

```bash
docker-compose up --build
```

---

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment | `development` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/task-tracker` |
| `REDIS_HOST` | Redis hostname | `localhost` |
| `REDIS_PORT` | Redis port | `6379` |
| `REDIS_PASSWORD` | Redis password (optional) | — |
| `JWT_SECRET` | JWT signing secret | *(required)* |
| `JWT_EXPIRES_IN` | JWT expiry | `7d` |
| `CACHE_TTL` | Cache TTL in seconds | `300` |

---

## API Reference

All endpoints return JSON in the shape:
```json
{ "success": true, "message": "...", "data": { ... } }
```

### Auth

#### `POST /api/auth/signup`
Create a new account.

**Body:**
```json
{ "name": "Alice", "email": "alice@example.com", "password": "password123" }
```

**Response `201`:**
```json
{ "data": { "user": { ... }, "token": "eyJ..." } }
```

---

#### `POST /api/auth/login`
Authenticate and receive a JWT.

**Body:**
```json
{ "email": "alice@example.com", "password": "password123" }
```

**Response `200`:**
```json
{ "data": { "user": { ... }, "token": "eyJ..." } }
```

---

### Tasks

All task endpoints require `Authorization: Bearer <token>`.

#### `GET /api/tasks`
List tasks for the logged-in user.

**Query params (optional):**
| Param | Type | Description |
|---|---|---|
| `status` | `pending \| completed` | Filter by status |
| `dueBefore` | ISO date string | Tasks due on or before this date |
| `dueAfter` | ISO date string | Tasks due on or after this date |

**Response `200`:**
```json
{ "data": { "tasks": [...], "count": 2 } }
```

---

#### `POST /api/tasks`
Create a new task.

**Body:**
```json
{
  "title": "Finish report",
  "description": "Q4 summary",
  "status": "pending",
  "dueDate": "2025-01-31T23:59:59Z"
}
```

**Response `201`:**
```json
{ "data": { "task": { ... } } }
```

---

#### `PUT /api/tasks/:id`
Update a task (any subset of fields).

**Body:**
```json
{ "status": "completed" }
```

---

#### `DELETE /api/tasks/:id`
Delete a task.

---

## Redis Caching Strategy

- `GET /api/tasks` results are cached per-user, per-filter-combination (e.g. key: `tasks:user:<userId>:s:pending`).
- Cache TTL defaults to **300 seconds** (configurable via `CACHE_TTL`).
- Cache is **automatically invalidated** whenever the user creates, updates, or deletes a task using a wildcard `tasks:user:<userId>*` delete.
- Redis failures are handled **gracefully** — the API continues to work even if Redis is unavailable.

---

## Running Tests

```bash
# Run all tests
npm test

# Run with coverage report
npm run test:coverage
```

Tests use `mongodb-memory-server` and `ioredis-mock` — no external services needed.

Coverage target: **≥70%**.

---

## Security Highlights

- Passwords hashed with **bcryptjs** (12 salt rounds)
- JWT tokens with configurable expiry
- **Helmet** for HTTP security headers
- **express-rate-limit** (100 req / 15 min per IP)
- Input validation via **Zod** schemas on all endpoints
- Tasks are always scoped to the authenticated user (no cross-user data leakage)

---

## Git Commit Convention

Commits follow the pattern: `type(scope): message`

Examples:
- `feat(auth): add JWT-based login`
- `feat(tasks): add Redis caching for GET /tasks`
- `test(integration): add task route tests`
- `chore: add docker-compose setup`
