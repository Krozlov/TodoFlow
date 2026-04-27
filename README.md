# TodoFlow 📝

A production-ready, full-stack Todo application built with **Next.js 14**, **Prisma**, **PostgreSQL**, and **Tailwind CSS**. Features JWT authentication, full CRUD, search/filter, dark mode, and comprehensive test coverage.

---

## ✨ Features

| Feature | Details |
|---|---|
| 🔐 Authentication | JWT via secure `httpOnly` cookies, register/login/logout |
| ✅ Full CRUD | Create, read, update, delete todos with optimistic UI |
| 🔍 Search & Filter | Real-time search, filter by status and priority |
| 📄 Pagination | Server-side pagination with page controls |
| ✔️ Bulk Actions | Mark all complete, delete all completed |
| 🌙 Dark Mode | System-preference aware, persisted toggle |
| 📱 Responsive | Mobile-first layout works on all screen sizes |
| 🧪 Tests | Unit + integration tests with Jest & Testing Library |
| ⚡ Caching | React Query with 30s stale time and optimistic updates |

---

## 🛠 Tech Stack

| Layer | Choice | Rationale |
|---|---|---|
| Framework | Next.js 14 (App Router) | Full-stack SSR/API routes in one repo |
| Database | PostgreSQL + Prisma | Type-safe ORM, great migrations, relations |
| Auth | JWT (`jose`) + `httpOnly` cookie | Stateless, XSS-resistant, no session DB needed |
| Styling | Tailwind CSS | Utility-first, dark mode, responsive out of the box |
| State | Zustand + React Query | Local UI state (Zustand) + server state (React Query) |
| Validation | Zod | Single schema shared between frontend and backend |
| Testing | Jest + Testing Library | Standard, well-supported, good coverage tooling |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18.17+
- **PostgreSQL** 14+ running locally or a connection URL (e.g. Supabase, Neon, Railway)
- **npm** or **pnpm**

---

### 1. Clone & install

```bash
git clone https://github.com/your-username/todo-app.git
cd todo-app
npm install
```

---

### 2. Configure environment

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/todoapp?schema=public"
JWT_SECRET="your-super-long-random-secret-minimum-32-characters"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

To generate a secure `JWT_SECRET`:
```bash
openssl rand -hex 32
```

---

### 3. Set up the database

```bash
# Push schema to the database (creates tables)
npm run db:push

# Seed with a demo user and sample todos
npm run db:seed
```

Demo credentials after seeding:
- **Email:** `demo@todoapp.com`
- **Password:** `demo1234`

---

### 4. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You'll be redirected to `/login`.

---

## 🧪 Running Tests

```bash
# Run all tests
npm test

# Watch mode during development
npm run test:watch

# Generate coverage report
npm run test:coverage
```

Test files live in `tests/` and mirror the `src/` structure:
- `tests/lib/` — validation schemas, utilities, API helpers
- `tests/api/` — API route integration tests (Prisma mocked)
- `tests/components/` — UI component unit tests
- `tests/store/` — Zustand store tests

---

## 🗂 Project Structure

```
todo-app/
├── prisma/
│   ├── schema.prisma          # Database schema (User, Todo, enums)
│   └── seed.ts                # Demo data seeder
│
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/          # register, login, logout, me
│   │   │   └── todos/         # CRUD + bulk endpoints
│   │   ├── dashboard/         # Protected main page
│   │   ├── login/
│   │   ├── register/
│   │   ├── layout.tsx         # Root layout with providers
│   │   └── globals.css
│   │
│   ├── components/
│   │   ├── auth/              # LoginForm, RegisterForm
│   │   ├── layout/            # Navbar
│   │   ├── todo/              # TodoList, TodoCard, TodoForm, TodoFilters
│   │   ├── ui/                # Reusable primitives (Button, Input, Modal…)
│   │   └── providers.tsx      # React Query + Toaster setup
│   │
│   ├── hooks/
│   │   ├── use-auth.ts        # Auth mutations with navigation
│   │   ├── use-todos.ts       # All todo queries/mutations
│   │   └── use-dark-mode.ts   # Persisted theme toggle
│   │
│   ├── lib/
│   │   ├── auth.ts            # JWT create/verify, cookie helpers
│   │   ├── api-utils.ts       # Consistent response formatters
│   │   ├── prisma.ts          # Prisma singleton
│   │   ├── utils.ts           # cn() helper
│   │   └── validations.ts     # Zod schemas (shared frontend/backend)
│   │
│   ├── services/
│   │   ├── auth.service.ts    # Client-side auth API calls
│   │   └── todo.service.ts    # Client-side todo API calls
│   │
│   ├── store/
│   │   ├── auth.store.ts      # Persisted user state
│   │   └── filter.store.ts    # Todo filter/pagination state
│   │
│   ├── types/
│   │   └── index.ts           # Shared TypeScript interfaces
│   │
│   └── middleware.ts          # Route protection (redirect logic)
│
└── tests/                     # All test files
```

---

## 🏗 Key Architectural Decisions

### JWT in `httpOnly` cookies
Rather than storing tokens in `localStorage` (vulnerable to XSS), the JWT is stored in an `httpOnly`, `Secure`, `SameSite=Lax` cookie. The middleware runs on the Edge and verifies the token before any protected page renders — no round-trip to a session DB needed.

### Zod schemas shared between layers
All validation schemas (`src/lib/validations.ts`) are imported in both API routes *and* frontend forms. A single source of truth means the client and server always agree on constraints, and TypeScript types are inferred from them automatically.

### React Query for server state, Zustand for UI state
- **React Query** handles API data: caching, background refetching, stale-while-revalidate, and `keepPreviousData` for smooth pagination.
- **Zustand** handles ephemeral UI state (current user, active filters) that doesn't belong in the server cache.

### Prisma single-instance pattern
`src/lib/prisma.ts` uses a global variable to prevent multiple Prisma Client instances during Next.js hot-reload in development — a standard pattern that avoids "too many connections" errors.

### API utility functions
`src/lib/api-utils.ts` provides typed helpers (`successResponse`, `errorResponse`, `unauthorizedResponse`, etc.) so every API route returns consistent JSON shapes. This makes frontend error handling predictable.

---

## 🚢 Deployment (Vercel + Neon)

1. Push your code to GitHub
2. Create a new project on [vercel.com](https://vercel.com)
3. Add a PostgreSQL database (Vercel Postgres or [neon.tech](https://neon.tech))
4. Set environment variables in Vercel dashboard:
   - `DATABASE_URL`
   - `JWT_SECRET`
5. Deploy — Vercel auto-runs the build

After first deploy, run migrations:
```bash
npx prisma migrate deploy
```

---

## 📜 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run db:push` | Sync Prisma schema to DB |
| `npm run db:migrate` | Create a named migration |
| `npm run db:studio` | Open Prisma Studio (DB GUI) |
| `npm run db:seed` | Seed demo data |
| `npm test` | Run all tests |
| `npm run test:coverage` | Tests + coverage report |

---

## 🔒 Security Checklist

- [x] Passwords hashed with `bcrypt` (cost factor 12)
- [x] JWTs signed with HS256 and 7-day expiry
- [x] Auth token in `httpOnly` cookie (no JS access)
- [x] Constant-time password comparison (prevents timing attacks)
- [x] All API routes verify ownership (`userId` check) before mutations
- [x] Input validated with Zod before hitting the database
- [x] Prisma parameterised queries (no raw SQL injection risk)
- [x] `Cascade` delete: user deletion removes all their todos

---

## 📄 License

MIT — free to use for personal and commercial projects.
