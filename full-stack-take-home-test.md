# Aptech Solutions — Full-Stack Developer Assessment

**Position:** Full-Stack Developer (4+ Years Experience)  
**Location:** Surat — Work From Office  
**Time Limit:** 8–10 hours (actual working time)
**Submission Deadline:** Within 2 days from the date of assignment
**Submission:** GitHub repo + 5-min Loom video

---

## Overview

Build a **Project & Task Management System** with background processing, caching, and export functionality. This assessment evaluates your ability to build production-quality full-stack applications using our core tech stack.

---

## Tech Stack Requirements

| Layer         | Technology                         |
| ------------- | ---------------------------------- |
| Backend       | Node.js, Express, TypeScript       |
| Database      | PostgreSQL                         |
| Cache & Queue | Redis, Bull/BullMQ                 |
| Frontend      | React 18+, TypeScript, TailwindCSS |
| Auth          | JWT                                |

---

## Part 1: Backend

### Database Schema

Design and implement the following schema using migrations (Prisma/TypeORM/Knex):

```
users
├── id (uuid, primary key)
├── name (string)
├── email (string, unique)
├── password_hash (string)
└── created_at (timestamp)

projects
├── id (uuid, primary key)
├── name (string)
├── description (text, nullable)
├── owner_id (uuid, foreign key → users)
└── created_at (timestamp)

tasks
├── id (uuid, primary key)
├── project_id (uuid, foreign key → projects)
├── title (string)
├── description (text, nullable)
├── status (enum: todo, in_progress, done)
├── priority (enum: low, medium, high)
├── assigned_to (uuid, foreign key → users, nullable)
├── due_date (date, nullable)
└── created_at (timestamp)

exports
├── id (uuid, primary key)
├── project_id (uuid, foreign key → projects)
├── user_id (uuid, foreign key → users)
├── status (enum: pending, processing, completed, failed)
├── file_path (string, nullable)
├── created_at (timestamp)
└── completed_at (timestamp, nullable)
```

### API Endpoints

#### Authentication

| Method | Endpoint             | Description              |
| ------ | -------------------- | ------------------------ |
| POST   | `/api/auth/register` | Register new user        |
| POST   | `/api/auth/login`    | Login, returns JWT token |

#### Projects (Protected)

| Method | Endpoint            | Description                         |
| ------ | ------------------- | ----------------------------------- |
| GET    | `/api/projects`     | List user's projects (cached)       |
| POST   | `/api/projects`     | Create new project                  |
| GET    | `/api/projects/:id` | Get project with all tasks (cached) |

#### Tasks (Protected)

| Method | Endpoint         | Description                               |
| ------ | ---------------- | ----------------------------------------- |
| POST   | `/api/tasks`     | Create task                               |
| PATCH  | `/api/tasks/:id` | Update task (status, assignment, details) |
| DELETE | `/api/tasks/:id` | Delete task                               |

#### Export (Protected, Queue-Based)

| Method | Endpoint                   | Description                                     |
| ------ | -------------------------- | ----------------------------------------------- |
| POST   | `/api/projects/:id/export` | Trigger export job, returns job/export ID       |
| GET    | `/api/exports/:id`         | Check export status, get download link if ready |
| GET    | `/api/exports`             | List user's export history                      |

### Implementation Requirements

#### 1. Job Queue (Bull + Redis)

Implement background export processing:

- When `POST /api/projects/:id/export` is called:
  1. Create an `exports` record with status `pending`
  2. Add job to Bull queue
  3. Return export ID immediately

- Queue worker should:
  1. Update status to `processing`
  2. Fetch project and all tasks
  3. Generate CSV or JSON file containing:
     - Project details (name, description, created date)
     - All tasks with complete details
     - Summary statistics (total tasks, count by status, count by priority)
  4. Save file to `/exports` directory (or similar)
  5. Update record: status = `completed`, file_path = path, completed_at = now
  6. On error: status = `failed`

#### 2. Caching (Redis)

Implement cache-aside pattern:

| Data                | Cache Key Pattern        | TTL       |
| ------------------- | ------------------------ | --------- |
| User's project list | `projects:user:{userId}` | 5 minutes |
| Project with tasks  | `project:{projectId}`    | 2 minutes |

Cache invalidation rules:

- Invalidate project list when: project created/deleted
- Invalidate project detail when: project updated, task created/updated/deleted

#### 3. Code Quality Requirements

- TypeScript with `strict: true`
- Input validation using Zod (recommended) or Joi
- Consistent error response format:
  ```json
  {
    "success": false,
    "error": {
      "code": "VALIDATION_ERROR",
      "message": "Description of the error"
    }
  }
  ```
- JWT middleware for protected routes
- Proper HTTP status codes

---

## Part 2: Frontend

### Pages & Features

#### 1. Authentication Pages

- **Login Page:** Email & password form, error handling
- **Register Page:** Name, email, password form
- Redirect to dashboard on successful auth
- Store JWT in localStorage/memory

#### 2. Dashboard Page

- Display list of user's projects as cards or list items showing:
  - Project name
  - Task count
  - Created date
- "New Project" button → opens modal or inline form
- Click on project → navigate to project detail page

#### 3. Project Detail Page

- **Header:** Project name, description, "Export" button
- **Task List:**
  - Show all tasks with: title, status badge, priority indicator, assignee
  - Visual status indicators (color-coded badges)
  - Filter dropdown/tabs by status (All / To Do / In Progress / Done)
- **Add Task:** Form or modal to create new task
- **Edit Task:** Click to edit, update status via dropdown or buttons

#### 4. Export Feature

- "Export Project" button in project header
- On click:
  - Call export API
  - Show toast/notification: "Export started"
  - Button changes to "Exporting..." or show spinner
- Poll `GET /api/exports/:id` every 2-3 seconds OR show link to exports page
- When complete: show "Download" button/link

### Technical Requirements

- **React 18+** with functional components and hooks
- **TypeScript** throughout (no `any` types)
- **TailwindCSS** for all styling — do NOT use component libraries (MUI, Chakra, etc.)
- **React Query (TanStack Query)** for server state management
- Proper loading states (skeletons or spinners)
- Error states with user-friendly messages
- Basic responsive design (works on desktop and tablet)

---

## Part 3: System Design Document

Create a `DESIGN.md` file in your repository root. Keep responses concise (half page total).

Answer these three questions:

1. **Caching Strategy:** How does your cache invalidation work? What happens if cache and database get out of sync?

2. **Failure Handling:** What happens if an export job fails midway? How would you handle retries?

3. **Improvements:** Name one thing you would improve or add if you had 4 more hours.

---

## Expected Time Breakdown

| Task                                       | Estimated Time |
| ------------------------------------------ | -------------- |
| Project setup (monorepo/configs/env)       | 30 mins        |
| Database schema + migrations               | 1 hour         |
| Auth endpoints + JWT middleware            | 1 hour         |
| Project & Task CRUD endpoints              | 1.5 hours      |
| Redis caching layer                        | 1 hour         |
| Export queue + worker + file generation    | 1.5 hours      |
| Frontend: Auth pages + routing             | 1 hour         |
| Frontend: Dashboard + project list         | 1 hour         |
| Frontend: Project detail + task management | 1.5 hours      |
| Frontend: Export feature                   | 30 mins        |
| Polish, DESIGN.md, README, video           | 1 hour         |
| **Total**                                  | **~10 hours**  |

---

## Submission Checklist

- [ ] GitHub repository (public, or invite `pranav-aptech` if private)
- [ ] `README.md` with:
  - Setup instructions (how to run locally)
  - Environment variables needed
  - Any assumptions or notes
- [ ] `.env.example` file with all required variables
- [ ] `DESIGN.md` with system design answers
- [ ] Loom video (5 minutes max):
  - Quick demo of working application
  - Brief code walkthrough highlighting key decisions
- [ ] Clean Git history with meaningful commit messages

---

## Recommended Project Structure

```
project-root/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── models/ (or prisma/)
│   │   ├── routes/
│   │   ├── services/
│   │   ├── jobs/
│   │   ├── utils/
│   │   └── index.ts
│   ├── exports/          # Generated export files
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── services/     # API calls
│   │   ├── types/
│   │   └── App.tsx
│   ├── package.json
│   └── tsconfig.json
├── DESIGN.md
├── README.md
└── .env.example
```

---

## Important Notes

- **Commit frequently** with meaningful messages. We review Git history.
- **It's okay to use AI tools** (ChatGPT, Copilot, Claude) — but be prepared to explain every line of your code in a follow-up interview.
- **If you get stuck**, document the blocker in README and move on to other parts.
- **Don't over-engineer.** We want to see clean, practical code — not excessive abstractions.

---

## Questions?

Email **info@aptechsolutions.io** with subject line: "Full-Stack Assessment Question"

---

**Good luck! We look forward to reviewing your submission.**

— Aptech Solutions
