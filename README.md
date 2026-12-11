# week06 - Social media app

## How to run
```bash
npm install
cp .env.example .env
npm run dev     # development (auto-restart)
npm start       # production
```

## Test accounts
`alice` / `password123` and `bob` / `password123`

## API
Protected routes need the header `Authorization: Bearer <token>`.

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | /api/auth/register | no | `{ username, password, displayName?, bio? }` |
| POST | /api/auth/login | no | `{ username, password }` returns `{ token, user }` |
| POST | /api/auth/logout | yes | ends the session |
| GET | /api/auth/me | yes | current user |
| GET | /api/users | no | list users |
| GET | /api/users/:id | no | one user |
| PUT | /api/users/:id | yes (own) | `{ displayName?, bio? }` |
| DELETE | /api/users/:id | yes (own) | delete account |
| GET | /api/posts | no | list posts, optional `?userId=` |
| GET | /api/posts/:id | no | one post |
| POST | /api/posts | yes | `{ text }` |
| POST | /api/posts/:id/repost | yes | repost a post |
| DELETE | /api/posts/:id | yes (own) | delete a post |
| GET | /api/saves | yes | placeholder |
| GET | /api/messages | yes | placeholder |

## Structure
- `data/` users, posts (incl. reposts), saves, messages, sessions (JSON)
- `public/` static frontend
- `src/app.js` builds the app (does not listen)
- `src/server.js` app.listen() + shutdown
- `src/errors.js` AppError
- `src/store.js` data access (JSON files)
- `src/routes/` auth, users, posts, saves, messages
- `src/middleware/` logger, errors, auth
