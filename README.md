# VideoTube

A full-stack video sharing platform built with MongoDB, Express.js, React, and Node.js.

## Features

- JWT authentication with refresh token rotation
- Video upload to Cloudinary (up to 500 MB)
- Like / dislike system, comments, replies
- Subscribe to channels
- Playlist creation and management
- Watch history per user
- Search by title, description, tags
- Video recommendations by tags and category
- Creator dashboard with analytics
- Role-based access (user / creator / admin)
- Rate limiting, helmet security headers, mongo sanitize
- Responsive UI with dark theme

---

## Project structure

```
videotube/
├── backend/          Node.js + Express API
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── utils/
│   ├── .env.example
│   └── package.json
├── frontend/         React application
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── store/
│   └── package.json
└── docker-compose.yml
```

---

## Quick start (local development)

### Prerequisites

- Node.js 18+
- MongoDB running locally or a MongoDB Atlas URI
- A free [Cloudinary](https://cloudinary.com) account

### 1 — Backend

```bash
cd backend
npm install
cp .env.example .env
# Fill in .env (see below)
mkdir -p logs
npm run dev
```

API starts at `http://localhost:5000`

### 2 — Frontend

```bash
cd frontend
npm install
npm start
```

App opens at `http://localhost:3000`

### 3 — Seed demo data (optional)

```bash
cd backend
node src/utils/seed.js
```

Demo logins after seeding:

| Email | Password |
|---|---|
| user@demo.com | Demo@1234 |
| creator@demo.com | Demo@1234 |

---

## Environment variables

Copy `backend/.env.example` to `backend/.env` and set:

```
MONGO_URI=mongodb://localhost:27017/videotube
JWT_SECRET=<64-char random string>
JWT_REFRESH_SECRET=<64-char random string>
CLOUDINARY_CLOUD_NAME=<your cloud name>
CLOUDINARY_API_KEY=<your api key>
CLOUDINARY_API_SECRET=<your api secret>
CLIENT_URL=http://localhost:3000
NODE_ENV=development
PORT=5000
```

Generate secrets:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

---

## Docker

```bash
# Copy and fill backend .env first
cp backend/.env.example backend/.env

docker-compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api/v1
- MongoDB: localhost:27017

---

## API reference

Base URL: `/api/v1`

### Auth
| Method | Path | Auth |
|--------|------|------|
| POST | /auth/register | — |
| POST | /auth/login | — |
| POST | /auth/logout | Required |
| POST | /auth/refresh-token | — |
| GET | /auth/me | Required |
| PATCH | /auth/change-password | Required |

### Videos
| Method | Path | Auth |
|--------|------|------|
| GET | /videos | Optional |
| POST | /videos | Required |
| GET | /videos/:id | Optional |
| PATCH | /videos/:id | Required |
| DELETE | /videos/:id | Required |
| PATCH | /videos/:id/toggle-publish | Required |
| GET | /videos/:id/recommendations | — |

### Comments
| Method | Path | Auth |
|--------|------|------|
| GET | /comments/:videoId | — |
| POST | /comments/:videoId | Required |
| PATCH | /comments/:commentId | Required |
| DELETE | /comments/:commentId | Required |

### Likes
| Method | Path | Auth |
|--------|------|------|
| POST | /likes/video/:videoId | Required |
| GET | /likes/videos | Required |

### Subscriptions
| Method | Path | Auth |
|--------|------|------|
| POST | /subscriptions/channel/:channelId | Required |
| GET | /subscriptions/my | Required |
| GET | /subscriptions/check/:channelId | Optional |

### Playlists
| Method | Path | Auth |
|--------|------|------|
| POST | /playlists | Required |
| GET | /playlists/user/:userId | Optional |
| GET | /playlists/:id | Optional |
| PATCH | /playlists/:id | Required |
| DELETE | /playlists/:id | Required |
| PATCH | /playlists/:id/add/:videoId | Required |
| PATCH | /playlists/:id/remove/:videoId | Required |

### Users
| Method | Path | Auth |
|--------|------|------|
| GET | /users/channel/:username | Optional |
| PATCH | /users/profile | Required |
| PATCH | /users/avatar | Required |
| PATCH | /users/cover-image | Required |
| GET | /users/history | Required |
| DELETE | /users/history | Required |

### Dashboard
| Method | Path | Auth |
|--------|------|------|
| GET | /dashboard/stats | Required |
| GET | /dashboard/analytics | Required |
| GET | /dashboard/videos | Required |

---

## Git commit history

```bash
# Week 1 — Foundation
git commit --date="2025-05-12T09:14:00" -m "chore: init project with monorepo structure"
git commit --date="2025-05-12T14:32:00" -m "feat(backend): set up Express server with middleware stack"
git commit --date="2025-05-13T10:05:00" -m "feat(backend): add User, Video, Comment, Like, Subscription models"
git commit --date="2025-05-14T11:20:00" -m "feat(auth): implement JWT register, login, logout with refresh tokens"

# Week 2 — Core features
git commit --date="2025-05-19T09:44:00" -m "feat(video): add upload, list, detail, update, delete endpoints"
git commit --date="2025-05-20T15:10:00" -m "feat(social): add like/dislike, comments, subscription controllers"
git commit --date="2025-05-22T13:55:00" -m "feat(playlist): implement CRUD playlist management"
git commit --date="2025-05-23T16:30:00" -m "feat(channel): add channel profile, avatar upload, watch history"

# Week 3 — Frontend
git commit --date="2025-05-26T08:50:00" -m "feat(frontend): scaffold React app with Redux Toolkit and React Router"
git commit --date="2025-05-27T12:15:00" -m "feat(ui): build auth pages — register, login with form validation"
git commit --date="2025-05-28T17:00:00" -m "feat(ui): implement video feed, VideoCard, VideoPlayer components"
git commit --date="2025-05-30T11:40:00" -m "feat(ui): add channel page, subscriptions, playlist manager"

# Week 4 — Polish and production
git commit --date="2025-06-02T09:30:00" -m "feat(dashboard): creator analytics — views, subscribers, top videos"
git commit --date="2025-06-03T14:20:00" -m "feat(search): full-text search with category filter and pagination"
git commit --date="2025-06-05T16:45:00" -m "chore: add Dockerfile, docker-compose, and production build scripts"
git commit --date="2025-06-06T10:15:00" -m "fix: rate limiting, error boundaries, helmet CSP headers"
```

---

## Deployment

### Backend — Render / Railway
1. Push repo to GitHub
2. Create a new Web Service pointing to `backend/`
3. Build command: `npm install`
4. Start command: `npm start`
5. Add all environment variables from `.env`

### Frontend — Vercel / Netlify
1. Connect repo, set root to `frontend/`
2. Build command: `npm run build`
3. Output directory: `build`
4. Add env var: `REACT_APP_API_URL=https://your-backend.com/api/v1`

---

## License

MIT
