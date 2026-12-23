# TaskFlow

TaskFlow is a full-stack task management workspace. Each user registers an account, signs in, and manages only their own tasks: create, read, update, complete and delete, with status filtering, title and description search, due dates and a dashboard.

## Problem it solves

Personal to-do lists are either local-only or shared with everyone. TaskFlow keeps each person's tasks private to their account, on a server they can deploy themselves, and gives them the basics of a real workflow: priorities, statuses, due dates and a quick view of what is left to do.

## Features

- Registration and login with bcrypt password hashing and JWT sessions
- Protected dashboard, task list, create and edit routes
- Create, read, update, complete and delete tasks
- Tasks are owner-scoped: one user cannot read, edit or delete another user's tasks, and a task's owner cannot be changed through the API
- Status (Pending, In Progress, Completed) and priority (Low, Medium, High) badges, due dates, dashboard counts
- Case-insensitive title and description search, combined with status filters; search text is treated literally, so characters like `(` are safe
- Loading, empty, validation, confirmation, error and toast states
- Responsive sidebar navigation for mobile and desktop
- Automated API tests (Jest and Supertest) against an in-memory MongoDB

## Technologies used

| Layer    | Technologies                                                                 |
| -------- | ---------------------------------------------------------------------------- |
| Frontend | React 19, Vite, React Router, Axios, Lucide React, React Hot Toast           |
| Backend  | Node.js, Express 5, Mongoose 9, JWT (jsonwebtoken), bcryptjs, CORS, dotenv  |
| Database | MongoDB (MongoDB Atlas or a local server)                                    |
| Tooling  | Prettier, oxlint, Jest, Supertest, mongodb-memory-server                     |

## Architecture

### Diagram

```text
+---------------------------+
|  Browser                  |
|  React + Vite SPA         |
|  (frontend/)              |
+------------+--------------+
             | HTTPS, JSON
             | Authorization: Bearer <JWT>
             v
+---------------------------+
|  Express 5 API            |
|  (backend/server.js)      |
|                           |
|  /api/auth  -> register,  |
|                login      |
|  /api/tasks -> protect    |
|     (authMiddleware)      |
|     -> taskController     |
|  errorMiddleware          |
+------------+--------------+
             | Mongoose
             v
+---------------------------+
|  MongoDB                  |
|  users:  name, email,     |
|          password (hash)  |
|  tasks:  title, desc,     |
|          status, priority,|
|          dueDate,        |
|          user -> users   |
+---------------------------+
```

### Folder structure

```text
Task-management/
  README.md
  netlify.toml              Netlify build for the frontend (SPA redirect)
  docs/
    screenshots/            Screenshots used in this README
  backend/
    server.js               Express app; exports `app`, starts only when run directly
    .env.example            Backend environment variables (placeholders)
    config/db.js            MongoDB connection
    controllers/
      authController.js     register, login
      taskController.js     task CRUD, complete, owner-scoped queries
    middleware/
      authMiddleware.js     JWT check, loads req.user
      errorMiddleware.js    maps Mongoose and other errors to JSON
    models/
      User.js
      Task.js
    routes/
      authRoutes.js
      taskRoutes.js
    tests/
      api.test.js           Jest + Supertest API tests
  frontend/
    .env.example            Frontend environment variables (placeholder)
    index.html
    vite.config.js
    src/
      App.jsx, main.jsx     routing and app shell
      context/AuthContext.jsx
      services/api.js       Axios instance with the bearer token
      components/           Navbar, Sidebar, TaskCard, TaskForm, TaskFilter, ...
      pages/                Login, Register, Dashboard, Tasks, CreateTask, EditTask, NotFound
```

## Setup and installation

You need Node.js (a current LTS release) and npm, plus one of:

- **MongoDB Atlas** (hosted): create a free cluster, add a database user, allow your IP address under Network Access, then copy the connection string from "Connect", replacing the username, password and database name.
- **Local MongoDB**: install MongoDB Community Server and use `mongodb://127.0.0.1:27017/taskflow`.

Copy the example environment files and fill in your values:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

`backend/.env.example`:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-host>/taskflow?retryWrites=true&w=majority
JWT_SECRET=replace-with-a-long-random-string
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
```

`frontend/.env.example`:

```env
VITE_API_URL=http://localhost:5000/api
```

Replace the placeholders with your own values. `JWT_SECRET` should be a long random string. Never commit real `.env` files; git already ignores them.

Install dependencies:

```bash
cd backend && npm install
cd ../frontend && npm install
```

## How to run

Run the API and the frontend in separate terminals.

```bash
# terminal 1: API on http://localhost:5000
cd backend
npm run dev        # nodemon; use `npm start` for plain node
```

```bash
# terminal 2: web app on http://localhost:5173
cd frontend
npm run dev
```

Open the URL Vite prints, normally `http://localhost:5173`. Check the API with `http://localhost:5000/api/health`.

### Tests

```bash
cd backend
npm test
```

The suite uses `mongodb-memory-server`, so it does not need a running MongoDB or your `.env`. The first run downloads a MongoDB binary, so it needs internet access; later runs reuse it. It covers register, login, task create, read, update and delete, cross-user isolation, the owner field being protected on update, and search with `(`.

### Other scripts

| Where    | Command            | What it does                          |
| -------- | ------------------ | ------------------------------------- |
| backend  | `npm start`        | Run the API with node                 |
| backend  | `npm run format`   | Prettier over the backend             |
| frontend | `npm run build`    | Production build into `frontend/dist` |
| frontend | `npm run lint`     | oxlint                                |
| frontend | `npm run format`   | Prettier over the frontend            |

### API

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/tasks?status=Pending&search=react`
- `POST /api/tasks`
- `GET /api/tasks/:id`
- `PUT /api/tasks/:id`
- `PATCH /api/tasks/:id/complete`
- `DELETE /api/tasks/:id`
- `GET /api/health`

Every task endpoint requires `Authorization: Bearer <token>`.

## Screenshots

**Login**

![Login](docs/screenshots/login.jpg)

**Dashboard**: task counts, recent tasks and upcoming due dates

![Dashboard](docs/screenshots/dashboard.jpg)

**My tasks**: status filter and actions

![Task list](docs/screenshots/tasks.jpg)

**Search**: matches title and description

![Search](docs/screenshots/search.jpg)

**Create a task**

![Create task](docs/screenshots/create-task.jpg)

## How the application was built

I built TaskFlow in these steps, from an empty folder to a working full-stack app (the original build, before the Code0 improvements below):

1. **Project setup:** split the repo into `backend/` (Node.js + Express) and `frontend/` (React + Vite). Configured environment variables with `dotenv` and CORS for the local frontend origins.
2. **Database layer:** connected to MongoDB with Mongoose (`config/db.js`) and designed two schemas: `User` (name, unique email, hashed password) and `Task` (title, description, status, priority, due date, owner), with enums, length limits and timestamps.
3. **Authentication API:** `POST /api/auth/register` hashes passwords with bcrypt. `POST /api/auth/login` checks them and returns a signed JWT (`authController.js`).
4. **Route protection:** `authMiddleware.js` verifies the `Bearer` token on every task request and attaches the user, returning 401 for missing, invalid or expired tokens.
5. **Task API (CRUD):** list, get, create, update, complete and delete endpoints in `taskController.js`, all scoped to the logged-in user, with status filtering, search and input validation.
6. **Error handling:** a central `errorMiddleware.js` that turns validation, duplicate-key and invalid-ID errors into clean JSON responses (400 / 409), plus a JSON 404 for unknown routes.
7. **Frontend foundation:** React Router routes with a `ProtectedRoute` guard, an `AuthContext` that stores the session, and an Axios instance (`services/api.js`) that attaches the token automatically.
8. **Auth screens:** Login and Register pages with form validation, loading states and toast messages.
9. **Task screens:** Dashboard (status counts, recent tasks, upcoming due dates), My tasks (search + status filter), Create and Edit forms sharing one `TaskForm` component, and a confirmation dialog for deletes.
10. **UI and layout:** a responsive sidebar and navbar, task cards with status and priority badges, and empty, loading and not-found states.

## AI development experience with Code0

This project started from my earlier TaskFlow work and was improved during this assessment using Code0, a visual Git client for VS Code with an AI coding agent. Code0 ran in two modes:

- **Direct changes** for small, named edits. Each edit and command was shown to me as a diff before it ran.
- **Planned work** for features. For the test suite, Code0 wrote a plan (goal, approach, risks, verification, task list), I approved it in the panel, and then it built the tasks one at a time, recording evidence for each.

The three commits made by Code0 during this assessment are `3c2dea8`, `d9c5027` and `01d5983`. What I found in practice:

- Plans need the repository name to match the checkout. The first plan named a repository that was not on this machine, so I corrected it and approved the plan again.
- Adding dev dependencies needed `npm install`, which was outside the commands the approved plan allowed, so it was run separately.
- Code0 reported on its own work as it went, including a wrong claim that Prettier was already a dependency. That was corrected in `01d5983`.
- One session hit the daily free-model limit on OpenRouter, so the work continued on Claude Code.

## Five tasks done with Code0

For each task: what Code0 did, and what I checked. The "Checked" list shows what ran during this assessment. Items marked "[ ] You" are for you to confirm.

### 1. Prettier reformat

**Code0 did:** Added `.prettierrc` files and `format` scripts to `backend/` and `frontend/`, and reformatted the JavaScript, JSX and CSS source (commit `3c2dea8`). Added Prettier 3.10.3 as a dev dependency in both packages (commit `01d5983`).

**Checked:**
- `frontend`: `prettier --check src index.html` passes.
- `backend`: `prettier --check .` flags 7 files: `controllers/authController.js`, `controllers/taskController.js`, `middleware/authMiddleware.js`, `tests/api.test.js`, `package.json`, `package-lock.json` and `.prettierrc`. The reformat is not complete on the backend.
- [ ] You: run `npm run format` in `backend/` and confirm the diff is formatting only.

### 2. Task-owner update vulnerability

**Problem:** `updateTask` passed `req.body` straight into `$set`, so a user could change a task's `user` field and move it to another account.

**Code0 did:** Changed `updateTask` so it accepts only `title`, `description`, `status`, `priority` and `dueDate`, and ignores other fields (commit `3c2dea8`). Validation still runs first.

**Checked:**
- `npm test`: "the user field cannot be changed on update" passes. It sends `user` set to another account's id and confirms the owner stays the same while the title updates.
- Cross-user access is covered too: another user's GET, PUT and DELETE return 404 and leave the task unchanged.
- Not checked: I did not run the test against the code from before the fix, so I haven't shown that it would have failed.

### 3. Search regex crash

**Problem:** Searching for `(` in `GET /api/tasks` returned a 500, because the search text went into a MongoDB `$regex` unescaped.

**Code0 did:** Added an `escapeRegex` helper and used it for both the title and description searches (commit `3c2dea8`, the same commit as task 2).

**Checked:**
- `npm test`: "searching for '(' returns 200 and matches literally" passes. It creates `Fix (login)` and confirms that searching `(` finds only that task.
- Not checked: the test was not run against the code from before the fix.
- [ ] You: search for `(`, `[` and `.` in the app and confirm you get a normal result.

### 4. API tests

**Code0 did:** Added Jest, Supertest and `mongodb-memory-server` to the backend, an `npm test` script, and `backend/tests/api.test.js`. `server.js` already exported `app` without starting a server when required, so no change was needed there (commit `d9c5027`).

**Checked:**
- `npm test` in `backend/`: 10 of 10 tests pass, exit 0. The suite covers register (201, duplicate 409, short password 400), login (token, 401 on a wrong password), task create, list, get, update and delete, cross-user isolation, the protected owner field, and two search cases.
- Not yet verified: the suite has only been run on this machine.
- [ ] You: run `npm test` on your machine and confirm 10 pass.

### 5. Small UI and config fixes

**Code0 did** (commit `01d5983`):
- `Navbar.jsx` greets by time of day: morning, afternoon or evening.
- `frontend/index.html` title changed from `frontend` to `TaskFlow`.
- Added `backend/.env.example` and `frontend/.env.example` with placeholder values.
- Added Prettier as a dev dependency in both packages.
- Fixed the oxlint warnings in `EditTask.jsx` and `Tasks.jsx`.
- Replaced `new: true` with `returnDocument: 'after'` in both `findOneAndUpdate` calls in `taskController.js`.

**Checked:**
- `npm run lint` in `frontend/`: the warnings in `EditTask.jsx` and `Tasks.jsx` are gone. One warning remains in `AuthContext.jsx` (`react-refresh/only-export-components`), which was outside this fix.
- `npm run build` in `frontend/` succeeds.
- `npm test` in `backend/` still passes 10 of 10.
- [ ] You: check the greeting at different times of day, and the browser tab title.

## Known limitations

- **Token storage:** the JWT is kept in `localStorage` (`frontend/src/services/api.js`, `AuthContext.jsx`). Any script that runs on the page can read it. An httpOnly cookie would be safer.
- **No logout on the server:** JWTs are stateless. A token stays valid until it expires (`JWT_EXPIRE`, 7 days by default), even after logout.
- **No rate limiting** on login or registration.
- **No pagination:** `GET /api/tasks` returns every matching task for the user.
- **Search is a regex scan** over title and description with no index. That is fine for small lists and will slow down on large ones.
- **Every task update needs a title:** `PUT /api/tasks/:id` validates the whole body, so a partial update without `title` returns 400.
- **No email verification or password reset.**
- **Deployment:** `netlify.toml` only sets the SPA fallback to `index.html`. The API has to be hosted separately, with `VITE_API_URL` pointing at it and `CLIENT_URL` allowing the frontend's origin.
- **Test setup:** the first `npm test` needs internet access to download a MongoDB binary.
- **Lint:** one oxlint warning remains in `AuthContext.jsx` (it exports a hook next to the provider).
- **Frontend README:** `frontend/README.md` is still the Vite template text.
