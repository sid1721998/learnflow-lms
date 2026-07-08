# LearnFlow LMS

A production-quality, multi-tenant learning management system (SaaS LMS) built as a portfolio demonstration. LearnFlow enables organizations to create, manage, and deliver online courses with full student progress tracking, certificates, and AI-powered course generation.

![LearnFlow Dashboard](https://via.placeholder.com/1200x600/4F46E5/ffffff?text=LearnFlow+LMS+Dashboard)

## ✨ Features

### For Administrators
- **Multi-tenant Architecture** — Each organization is fully isolated; users, courses, and data scoped per org
- **User Management** — Create and manage users with role-based access (Admin / Instructor / Student)
- **Course Management** — Full CRUD for courses with draft/published/archived status workflow
- **Analytics Dashboard** — Real-time enrollment metrics, completion rates, activity charts
- **AI Course Generator** — Generate complete course structures (with lessons and quizzes) using OpenAI

### For Instructors
- **Course Builder** — Rich lesson editor with text content, video embedding, and quiz creation
- **Drag-and-Drop Reordering** — Reorder lessons intuitively with up/down controls
- **Quiz Engine** — Multiple-choice quizzes with automatic scoring and pass/fail thresholds

### For Students
- **Learning Dashboard** — Track enrolled courses and overall progress
- **Course Player** — Distraction-free lesson viewer with content, embedded videos, and quizzes
- **Progress Tracking** — Per-lesson completion tracking with overall course progress percentage
- **Certificates** — Automatically generated completion certificates with unique certificate numbers

---

## 🏗 Architecture

```
learnflow/
├── artifacts/
│   ├── api-server/        # Express + Apollo GraphQL API (TypeScript)
│   │   ├── src/
│   │   │   ├── graphql/
│   │   │   │   ├── typeDefs.ts        # Full GraphQL SDL schema
│   │   │   │   ├── context.ts         # JWT auth context
│   │   │   │   └── resolvers/         # Feature-split resolvers
│   │   │   ├── services/
│   │   │   │   └── AIService.ts       # OpenAI integration (with fallback)
│   │   │   └── seed.ts                # Demo data seeder
│   │   └── build.mjs                  # esbuild configuration
│   └── learnflow/         # React + MUI frontend (TypeScript)
│       └── src/
│           ├── context/               # Auth context (JWT)
│           ├── graphql/               # Apollo operations (queries + mutations)
│           ├── pages/                 # Route-level components
│           └── components/            # Shared UI components
└── lib/
    └── db/                # Drizzle ORM schema + migrations
        └── src/schema/
            ├── organizations.ts
            ├── users.ts
            ├── courses.ts
            ├── lessons.ts
            ├── quizzes.ts
            ├── enrollments.ts
            ├── progress.ts
            └── certificates.ts
```

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Material UI (MUI), Apollo Client, Recharts, Wouter |
| Backend | Node.js, Express, Apollo Server 4, GraphQL |
| Database | PostgreSQL, Drizzle ORM |
| Auth | JWT (access token 15min, refresh token 7d), bcryptjs |
| AI | OpenAI GPT-3.5 Turbo (graceful fallback if no key) |
| Build | Vite (frontend), esbuild (backend) |
| CI/CD | GitHub Actions |
| Container | Docker + Docker Compose + Nginx |

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js 20+
- pnpm 9+
- PostgreSQL 15+

### Setup

```bash
# 1. Clone the repo
git clone https://github.com/your-org/learnflow.git
cd learnflow

# 2. Install all dependencies (monorepo)
pnpm install

# 3. Set environment variables
cp .env.example .env
# Edit .env:
#   DATABASE_URL=postgres://user:password@localhost:5432/learnflow
#   SESSION_SECRET=your-super-secret-jwt-key

# 4. Push database schema
pnpm --filter @workspace/db run push

# 5. Seed demo data
pnpm --filter @workspace/api-server exec tsx src/seed.ts

# 6. Start both services
pnpm --filter @workspace/api-server run dev   # API on :8080
pnpm --filter @workspace/learnflow run dev    # Frontend on :5173
```

### Demo Accounts

After seeding, these accounts are ready to use:

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@learnflow.com` | `Demo123!` |
| Instructor | `teacher@learnflow.com` | `Demo123!` |
| Student | `student@learnflow.com` | `Demo123!` |

**Organization slug for self-registration:** `acme-academy`

---

## 🐳 Docker Deployment

### With Docker Compose (recommended)

```bash
# Build and start all services
docker compose up -d

# View logs
docker compose logs -f

# Stop
docker compose down
```

Services started:
- **PostgreSQL** — `localhost:5432`
- **API Server** — `localhost:8080/api/graphql`
- **Frontend (Nginx)** — `localhost:3000`

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `SESSION_SECRET` | Yes | JWT signing secret (keep this secret!) |
| `OPENAI_API_KEY` | No | Enables AI course generation (works without it) |
| `PORT` | No | API server port (default: 8080) |

---

## 📡 GraphQL API

The GraphQL playground is available at `/api/graphql` in development mode.

### Key Operations

**Authentication**
```graphql
mutation Login($email: String!, $password: String!) {
  login(email: $email, password: $password) {
    token
    refreshToken
    user { id email role }
  }
}
```

**Course Management**
```graphql
query Courses {
  courses {
    id title difficulty status
    lessonCount enrollmentCount
  }
}

mutation CreateCourse($title: String!, $difficulty: CourseDifficulty) {
  createCourse(title: $title, difficulty: $difficulty) {
    id title
  }
}
```

**AI Course Generation**
```graphql
mutation GenerateAICourse($prompt: String!) {
  generateAICourse(prompt: $prompt) {
    title description
    lessons { title content }
  }
}
```

See `artifacts/api-server/src/graphql/typeDefs.ts` for the full schema.

---

## 🧪 CI/CD

The GitHub Actions workflow (`.github/workflows/test.yml`) runs on every push and PR:

1. **Type Check** — `tsc --noEmit` on both frontend and backend
2. **Build** — esbuild (API) + Vite (frontend), artifacts uploaded
3. **Docker Build** — builds and pushes to GitHub Container Registry (main branch only)

---

## 🎨 Design System

LearnFlow uses Material UI (MUI) with a custom enterprise theme:

- **Primary color**: Indigo (#4F46E5)
- **Font**: Inter (Google Fonts)
- **Dark mode**: Full dark mode support, toggled in the top navigation bar, persisted to localStorage
- **Responsive**: Sidebar collapses to a drawer on mobile

---

## 📁 Project Structure

This is a **pnpm monorepo** with two main artifacts and one shared library:

- `artifacts/api-server` — Express + Apollo GraphQL backend
- `artifacts/learnflow` — React SPA frontend
- `lib/db` — Shared Drizzle ORM schema and database client

---

## 🔐 Security Notes

For production deployment:
1. Set a strong, random `SESSION_SECRET` (min 64 chars)
2. Use SSL/TLS termination (Nginx or a reverse proxy)
3. Rotate JWT secrets periodically and implement refresh token rotation
4. Set `POSTGRES_PASSWORD` to a strong random value
5. Keep `OPENAI_API_KEY` in a secrets manager, not in `.env` files

---

## 📄 License

MIT — Built as a portfolio demonstration project.
