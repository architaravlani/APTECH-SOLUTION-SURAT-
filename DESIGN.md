# System Design & Architecture Document

This document outlines the architectural decisions, system components, and design patterns used in the full-stack Project Management application.

## 1. High-Level Architecture
The application follows a classic **Client-Server** architecture (MVC-based backend) designed for scalability, maintainability, and code reuse.

-   **Frontend**: Single Page Application (SPA) built with React 18, TypeScript, and TailwindCSS.
-   **Backend**: RESTful API built with Node.js, Express, and TypeScript.
-   **Database**: PostgreSQL managed via Prisma ORM.
-   **Caching & Queues**: Redis used for caching (Performance) and managing background jobs (BullMQ).

---

## 2. Backend Design Patterns & Structure

We implemented a robust **Layered Architecture** to separate concerns:

```
Request -> Router -> Controller -> Service -> Model (Prisma) -> Database
```

### 2.1 Class-Based Architecture
To ensure better code organization and memory management, the entire backend uses a **Class-Based Architecture**.
-   **Controllers**: Classes that handle HTTP requests/responses, input validation, and send standardized responses.
-   **Services**: Classes containing the core business logic. They are framework-agnostic (don't know about `req`/`res`).
-   **Models**: Static or Class-based wrappers around Prisma Client for data access.

### 2.2 Singleton Pattern
We utilize the **Singleton Design Pattern** for Services and the Database Client.
-   **Why?**: To prevent the overhead of creating multiple instances of stateless services and to maintain a single active connection pool to the database and Redis.
-   **Implementation**: Services are instantiated once (`export const authService = new AuthService()`) and imported throughout the app.

### 2.3 Dependency Injection (Concept)
While we use strict imports, the class structure allows for easy dependency injection in the future (e.g., passing a mock repository to a service constructor for testing).

---

## 3. Database Design (PostgreSQL + Prisma)

The database schema is relational and normalized.

### Entities
-   **User**: Central entity. Emails are unique. Password hashes are stored (never plain text).
-   **Project**: Belong to a User. Deleting a User cascades to Projects.
-   **Task**: Belongs to a Project. Has status (`todo`, `in_progress`, `done`) and priority (`low`, `medium`, `high`).
-   **Export**: Tracks the state of asynchronous data export jobs (`pending`, `processing`, `completed`, `failed`).

### Relationships
-   `User` 1 -- * `Project`
-   `User` 1 -- * `Task` (Assignee)
-   `Project` 1 -- * `Task`
-   `Project` 1 -- * `Export`

---

## 4. Caching Strategy (Redis)
We use a **Cache-Aside** strategy to minimize database load.

-   **Read Path**:
    1.  Check Redis for key (e.g., `project:{id}`).
    2.  **Hit**: Return cached JSON.
    3.  **Miss**: Fetch from DB, write to Redis with TTL (e.g., 1 hour), return data.

-   **Write Path (Cache Invalidation)**:
    -   When a resource is updated (PUT/POST/DELETE), we **delete** the specific cache key.
    -   We also invalidate list caches (e.g., creating a project invalidates the "all projects" list for that user).
    -   **Granularity**: Keys are namespaced `resource:id` (e.g., `task:uuid-123`).

---

## 5. Asynchronous Processing (BullMQ)
Heavy operations like "Exporting Project Data" are offloaded to a background queue to prevent blocking the main event loop.

1.  **Producer**: The API request adds a job to the `export-queue` and returns `202 Accepted` immediately with a Job ID.
2.  **Worker**: A separate worker process (or thread) picks up the job.
    -   Fetches project data from DB.
    -   Generates a JSON file.
    -   Updates the `Export` record status to `completed`.
3.  **Result**: Frontend polls (or could use WebSockets) to check if the export is ready for download.

---

## 6. Authentication & Security
-   **JWT (JSON Web Tokens)**: Stateless authentication. Tokens are signed with a secure secret and have an expiration.
-   **Password Hashing**: `bcryptjs` is used to hash passwords before storage. We compare hashes on login.
-   **Middleware**:
    -   `authenticate`: Verifies the JWT and attaches the user to the request object.
    -   **CORS**: Configured to allow requests only from the frontend domain.
    -   **Helmet**: Sets secure HTTP headers to prevent common attacks.
    -   **Zod**: Used for strict runtime validation of environment variables and request bodies.

---

## 7. Frontend Architecture (React)
-   **Component-Based**: usage of reusable components (Buttons, Modals, Forms).
-   **Hooks**: Custom hooks (e.g., `useAuth`, `useTasks`) to encapsulate state logic and API calls.
-   **State Management**: `Context API` (implied or used) for global auth state; `React Query` (or `swr`) recommended for server state.
-   **Styling**: `TailwindCSS` for utility-first, responsive design.

---

## 8. Future Improvements
1.  **WebSockets**: Replace polling for Export status and Task updates with real-time events.
2.  **Rate Limiting**: Add Redis-based rate limiting to prevent API abuse.
3.  **Integration Tests**: Add Supertest/Jest for end-to-end API testing.
