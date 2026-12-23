# TaskFlow

TaskFlow is a full-stack task management workspace. Each user registers an account, signs in, and manages only their own tasks: create, read, update, complete and delete, with status filtering, title and description search, due dates and a dashboard.

> **About this project.** This project started from my earlier TaskFlow work. It was improved during this assessment using Code0, an AI coding assistant inside VS Code. The original build was also done with Code0 in an earlier session. Section 8 explains how each part works, from the code.

## 1. Project name and description

**Problem it solves.** Personal to-do lists are either local-only or shared with everyone. TaskFlow keeps each person's tasks private to their account, on a server they can deploy themselves, and gives them the basics of a real workflow: priorities, statuses, due dates and a quick view of what is left to do.

## 2. Features

- Registration and login with bcrypt password hashing and JWT sessions
- Protected dashboard, task list, create and edit routes
- Create, read, update, complete and delete tasks
- Owner-scoped data: one user cannot read, edit or delete another user's tasks, and a task's owner cannot be changed through the API
- Status (Pending, In Progress, Completed) and priority (Low, Medium, High) badges, due dates, dashboard counts
- Case-insensitive title and description search, combined with status filters. Search text is treated literally, so characters like `(` are safe
- Loading, empty, validation, confirmation, error and toast states
- Responsive sidebar navigation for mobile and desktop
- Automated API tests (Jest and Supertest) against an in-memory MongoDB

## 3. Technologies used

| Layer    | Technologies                                                                |
| -------- | --------------------------------------------------------------------------- |
| Frontend | React 19, Vite, React Router, Axios, Lucide React, React Hot Toast          |
| Backend  | Node.js, Express 5, Mongoose 9, jsonwebtoken, bcryptjs, CORS, dotenv        |
| Database | MongoDB (MongoDB Atlas or a local server)                                   |
| Tooling  | Prettier, oxlint, Jest, Supertest, mongodb-memory-server, nodemon           |

## 4. Architecture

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
|          dueDate,         |
|          user -> users   |
+---------------------------+
```

### Folder structure

```text
Task-management/
  README.md
  README2.md                 Earlier build write-up (kept for reference)
  netlify.toml               Netlify build for the frontend (SPA redirect)
  docs/
    screenshots/             Screenshots used in this README
  backend/
    server.js                Express app; exports `app`, starts only when run directly
    .env.example             Backend environment variables (placeholders)
    config/db.js             MongoDB connection
    controllers/
      authController.js      register, login
      taskController.js      task CRUD, complete, owner-scoped queries
    middleware/
      authMiddleware.js      JWT check, loads req.user
      errorMiddleware.js     maps Mongoose and other errors to JSON
    models/
      User.js
      Task.js
    routes/
      authRoutes.js
      taskRoutes.js
    tests/
      api.test.js            Jest + Supertest API tests
  frontend/
    .env.example             Frontend environment variables (placeholder)
    index.html
    vite.config.js           Dev proxy for /api
    src/
      App.jsx, main.jsx      routes and app shell
      context/AuthContext.jsx
      services/api.js        Axios instance that adds the bearer token
      components/            Navbar, Sidebar, TaskCard, TaskForm, TaskFilter, ...
      pages/                 Login, Register, Dashboard, Tasks, CreateTask, EditTask, NotFound
```

## 5. Setup and installation

You need Node.js (a current LTS release) and npm, plus one of these databases:

- **MongoDB Atlas (hosted):** create a free cluster, add a database user, allow your IP address under Network Access, then copy the connection string from "Connect". Replace the username, password and database name.
- **Local MongoDB:** install MongoDB Community Server and use `mongodb://127.0.0.1:27017/taskflow`.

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

Replace the placeholders with your own values. `JWT_SECRET` should be a long random string. Real `.env` files are ignored by git and must not be committed.

Install dependencies:

```bash
cd backend && npm install
cd ../frontend && npm install
```

## 6. How to run

Run the API and the web app in separate terminals.

```bash
# terminal 1: API on http://localhost:5000
cd backend
npm run dev          # nodemon; use `npm start` for plain node
```

```bash
# terminal 2: web app on http://localhost:5173
cd frontend
npm run dev
```

Open the URL Vite prints, normally `http://localhost:5173`. Check the API at `http://localhost:5000/api/health`.

**Port note:** the frontend reads `VITE_API_URL`, so the example above sends API calls straight to port 5000. If `VITE_API_URL` is not set, Vite's dev proxy forwards `/api` to `localhost:5001` instead. Either set `VITE_API_URL` as shown, or set `PORT=5001` in `backend/.env`.

### Tests

```bash
cd backend
npm test
```

The suite uses `mongodb-memory-server`, so it needs neither a running MongoDB nor your `.env`. The first run downloads a MongoDB binary, so it needs internet access. Later runs reuse it. There are 10 tests, covering register, login, task create, read, update and delete, cross-user isolation, the owner field being protected on update, and search with `(`.

### Other scripts

| Where    | Command          | What it does                          |
| -------- | ---------------- | ------------------------------------- |
| backend  | `npm start`      | Run the API with node                 |
| backend  | `npm run format` | Prettier over the backend             |
| frontend | `npm run build`  | Production build into `frontend/dist` |
| frontend | `npm run lint`   | oxlint                                |
| frontend | `npm run format` | Prettier over the frontend            |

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

## 7. Screenshots

Images are in `docs/screenshots/`.

**Login**

![Login](docs/screenshots/login.jpg)

**Dashboard:** task counts, recent tasks and upcoming due dates

![Dashboard](docs/screenshots/dashboard.jpg)

**My tasks:** status filter and actions

![Task list](docs/screenshots/tasks.jpg)

**Search:** matches title and description

![Search](docs/screenshots/search.jpg)

**Create a task**

![Create task](docs/screenshots/create-task.jpg)

## 8. User stories: how each part is built

The app is split into user stories in the order it was built, from the empty repository to the finished app. Each story gives what the user wants, the acceptance points, and how the code does it. File paths are relative to the repository root.

### Part A: Foundation

**US-1: Run the API with settings from the environment.**
*As a developer, I want the API to read its settings from `.env`, so the same code runs locally and in deployment.*

- Acceptance: the server starts with `npm run dev`; the port, database URI, JWT secret and allowed frontend origin come from `.env`.
- How it works: `backend/server.js` loads `dotenv` first, then builds an Express 5 app. CORS allows the origin in `CLIENT_URL` plus local Vite ports (`localhost` and `127.0.0.1`, ports 5173–5179). It parses JSON bodies, serves `GET /api/health`, returns a JSON 404 for unknown routes, and then runs the error handler. The file exports `app` and listens on `PORT` (default 5000) only when run directly (`require.main === module`), so the tests can import it without starting a server.

**US-2: Store users and tasks in MongoDB.**
*As a developer, I want validated models for users and tasks, so bad data is rejected before it is saved.*

- Acceptance: a user has a name, a unique email and a password hash; a task has a title, an owner and optional fields with limits.
- How it works: `backend/config/db.js` connects with `mongoose.connect(process.env.MONGO_URI)` and throws a clear error if the variable is missing. `models/User.js` stores `name` (max 80, trimmed), `email` (required, unique, lower-case, trimmed) and `password` (the bcrypt hash, at least 6 characters). `models/Task.js` stores `title` (required, max 100), `description` (max 1000, default empty), `status` (enum Pending / In Progress / Completed, default Pending), `priority` (enum Low / Medium / High, default Medium), `dueDate`, and `user`, an indexed reference to the owner. Both schemas have `timestamps`.

**US-3: Get the same error shape every time.**
*As a user, I want clear error messages, so I know what went wrong.*

- Acceptance: every error response is `{ success: false, message }`.
- How it works: `backend/middleware/errorMiddleware.js` maps Mongoose validation errors to 400 with the messages joined, a duplicate key (code 11000) to 409 with "Email is already registered", and a bad ID (`CastError`) to 400 "Invalid task ID". Anything else uses `error.statusCode` or 500. The frontend shows `response.data.message` in a toast.

### Part B: Accounts

**US-4: Register.**
*As a visitor, I want to create an account with my name, email and password.*

- Acceptance: name, email and password are required; the password is at least 6 characters; the email is saved in lower case; a duplicate email gets 409; the password is never returned.
- How it works: `POST /api/auth/register` (`routes/authRoutes.js` → `controllers/authController.js`) checks the fields, then saves the user with the password hashed by `bcrypt.hash(password, 12)`. It returns 201 with `{ id, name, email }`. `pages/Register.jsx` checks the form first (all fields filled, length, passwords match), calls the API, shows a success toast, and sends the user to `/login`. It does not sign them in automatically.

**US-5: Log in.**
*As a registered user, I want to sign in and stay signed in.*

- Acceptance: correct credentials return a token; a wrong password or unknown email returns 401 with the same message.
- How it works: `POST /api/auth/login` finds the user by the lower-cased email and checks the password with `bcrypt.compare`. On success it signs a JWT with `JWT_SECRET`, which expires after `JWT_EXPIRE` (7 days by default), and returns the token and the user. `AuthContext.jsx` saves the token as `taskflow_token` and the user as `taskflow_user` in `localStorage`. `pages/Login.jsx` then goes to `/dashboard`.

**US-6: Reach only the pages I am allowed to see.**
*As a user, I want the task pages to require sign-in, and the API to check my token on every request.*

- Acceptance: without a valid token the API returns 401; a signed-out visitor who opens a private page is sent to `/login`.
- How it works: on the backend, `middleware/authMiddleware.js` reads `Authorization: Bearer <token>`, verifies it, loads the user without the password, and sets `req.user`. Bad input returns 401 with "Authentication token required", "Token expired" or "Invalid token", and a deleted user returns "User no longer exists". `routes/taskRoutes.js` runs it on every route with `router.use(protect)`. On the frontend, `services/api.js` adds the bearer header to every request, and `components/ProtectedRoute.jsx` renders the child routes only when `AuthContext` has a user; otherwise it redirects to `/login`. `App.jsx` puts `/login` and `/register` outside that guard, and everything else inside it.

**US-7: Log out.**
*As a user, I want to log out from every page.*

- Acceptance: logging out clears the saved session and returns to the login page.
- How it works: the "Log out" button in `components/Sidebar.jsx` calls `logout()` in `AuthContext.jsx`, which removes both `localStorage` keys and clears the user. The server keeps no session, so nothing is revoked on the server (see Known limitations).

### Part C: Tasks

**US-8: Create a task.**
*As a user, I want to create a task with a title, description, status, priority and due date.*

- Acceptance: the title is required (max 100 characters), the description is max 1000 characters, the due date must be a valid date, and the new task belongs to me.
- How it works: `POST /api/tasks` runs `createTask`, which checks the body with `validateBody` and returns the first error as 400. It then calls `Task.create({ ...req.body, user: req.user._id })`. The owner always comes from the token, so the body cannot choose it. `pages/CreateTask.jsx` renders the shared `components/TaskForm.jsx`, which checks the title and lengths before sending. On success it shows a toast and returns to `/tasks`.

**US-9: See my tasks.**
*As a user, I want to see my tasks, newest first.*

- Acceptance: the list only includes my tasks, sorted by creation date, newest first.
- How it works: `getTasks` starts from `{ user: req.user._id }` and sorts by `createdAt: -1`. `pages/Tasks.jsx` loads the list. Each row is a `components/TaskCard.jsx` showing title, description, status, priority and due date.

**US-10: Filter and search.**
*As a user, I want to narrow the list by status and by text in the title or description.*

- Acceptance: the status filter (All / Pending / In Progress / Completed) works; search ignores capitalisation; searching for `(` returns 200 and matches the text literally.
- How it works: `getTasks` adds `status` to the query unless it is `All`. For search, it adds an `$or` of two case-insensitive `$regex` conditions (title and description). Before building the regex, `escapeRegex` in `taskController.js` escapes special characters such as `(`, so user text is matched literally and cannot break the query. On the frontend, `components/TaskFilter.jsx` and `components/TaskSearch.jsx` set the filter and search state. `pages/Tasks.jsx` waits 180 ms after the last change (`setTimeout` in a `useEffect`, with `load` wrapped in `useCallback`) and then calls `GET /api/tasks` with the current values.

**US-11: Open and edit a task.**
*As a user, I want to open one of my tasks and change its details, without being able to change who owns it.*

- Acceptance: opening, editing and saving work for my tasks; another user's task returns 404; the owner field cannot be changed; a bad ID returns 400.
- How it works: `GET /api/tasks/:id` checks the ID with `mongoose.isValidObjectId`, then uses `findOne({ _id, user: req.user._id })`. Anyone else gets 404. `PUT /api/tasks/:id` validates the whole body, keeps only `title`, `description`, `status`, `priority` and `dueDate` (every other key is dropped), and runs `findOneAndUpdate` with the same owner-scoped query, `$set`, `runValidators: true` and `returnDocument: 'after'`. On the frontend, `pages/EditTask.jsx` loads the task, passes it to `TaskForm` in edit mode, and sends the form on submit. An error when loading returns the user to `/tasks`.

**US-12: Mark a task complete.**
*As a user, I want to mark a task done in one click.*

- Acceptance: the button appears only on tasks that are not completed; the card updates straight away.
- How it works: `PATCH /api/tasks/:id/complete` runs `completeTask`, which sets `status: 'Completed'` with the owner-scoped query and returns the updated task. `TaskCard.jsx` shows "Mark complete" when the status is not Completed. `pages/Tasks.jsx` replaces that item in its state with the response.

**US-13: Delete a task after confirming.**
*As a user, I want to delete a task, but only after I confirm.*

- Acceptance: the confirmation dialog appears first; Cancel keeps the task; Delete removes it from the list and the database.
- How it works: the trash button in `TaskCard.jsx` sets the selected task in `pages/Tasks.jsx`. `components/ConfirmDialog.jsx` asks for confirmation. On confirm, `DELETE /api/tasks/:id` runs `findOneAndDelete` with the owner-scoped query (404 if it is not mine), and the frontend removes the item from its list.

### Part D: Dashboard and layout

**US-14: See an overview on the dashboard.**
*As a user, I want to see counts, recent tasks and upcoming due dates when I sign in.*

- Acceptance: four counts (total, pending, in progress, completed); up to three recent tasks; up to three upcoming due dates for tasks that are not completed.
- How it works: `pages/Dashboard.jsx` fetches all of my tasks once with `GET /api/tasks`. It works out the counts in the browser by filtering that list by status, shows them with `components/DashboardStats.jsx`, takes the first three tasks as "recent", and sorts the tasks that have a due date and are not completed to get "upcoming".

**US-15: Move around on phones and desktops.**
*As a user, I want a sidebar and a top bar that work on any screen size.*

- Acceptance: on desktop the sidebar is always visible; on phones a menu button opens it, and choosing a link closes it again. The greeting changes with the time of day.
- How it works: `App.jsx` keeps the open or closed state of the sidebar in its `Shell` layout. `components/Sidebar.jsx` links to Dashboard, My tasks and New task, and has the logout button. `components/Navbar.jsx` has the menu button and a greeting picked by the current hour (Good morning before 12:00, Good afternoon before 18:00, otherwise Good evening) with the user's first name from `AuthContext`.

**US-16: Show clear loading, empty, error and not-found states.**
*As a user, I want to know what the app is doing at every step.*

- Acceptance: a loader shows while data loads; an empty list shows a call to action; errors show a toast or a form message; unknown URLs show a 404 page with a way back.
- How it works: `components/Loader.jsx` is shown while the list or dashboard loads. `components/EmptyState.jsx` links to create a task when the list is empty. `react-hot-toast` (`Toaster` in `App.jsx`) shows success and error messages. `TaskForm.jsx` shows validation messages under the form. `pages/NotFound.jsx` handles any route that does not match, and the API returns a JSON 404 for unknown `/api` routes.

### Part E: Quality

**US-17: Check the API automatically.**
*As a developer, I want tests that fail when the API breaks, so regressions are caught before release.*

- Acceptance: `npm test` in `backend/` runs the API tests with no real database and no running server.
- How it works: `backend/tests/api.test.js` (Jest and Supertest) imports `app` from `server.js`, starts `MongoMemoryServer`, connects Mongoose to it, and creates the indexes. Each test clears the collections afterwards. The 10 tests cover:
  - register (201, duplicate 409, short password 400);
  - login (a token on success, 401 on a wrong password);
  - task create, list, get, update and delete, with 404 after delete;
  - one user cannot read, edit or delete another user's task;
  - the owner field stays unchanged on update;
  - search for `(` returns 200 with only the literal match, and a search with no match returns an empty list.

## AI development experience with Code0

I used Code0, a visual Git client for VS Code with an AI coding agent, to improve this project during the assessment. I used it in two ways:

- **Direct changes** for small, named edits such as a rename, a fix or a config line. Code0 put each edit and command to me as a diff before it ran.
- **Planned work** for anything larger, such as the API test suite. Code0 read the code, wrote a plan (summary, approach, risks, verification commands and a task list), and waited for approval in its panel. Only then did it build the tasks one at a time, recording evidence for each.

What I learned from working this way:

- A plan has to name the repository that is actually checked out. My first plan named a repository that was not on this machine, so I corrected it and approved the plan again.
- A plan only allows the commands it lists. Installing the new test dependencies with `npm install` was not among them, so that step was run separately.
- Code0's reports need checking. It said Prettier was already a dependency when it was not, and that was corrected in commit `01d5983`.
- One session hit the daily free-model limit on OpenRouter, so the work continued on Claude Code.
- Read the commit history as well as the summary. Commit `3c2dea8` contains both the Prettier reformat and the two security fixes, so those changes are harder to review on their own.

## Tasks done with Code0

Seven tasks, each with what Code0 did and what I verified. The checkboxes are checks for you to confirm on your own machine. Code0's own test runs are recorded in the commit history and in the commands listed below.

### 1. Fix the task-owner update vulnerability

**What Code0 did:** `updateTask` passed `req.body` straight into `$set`, so a user could change a task's `user` field and move it to another account. Code0 changed the handler to accept only `title`, `description`, `status`, `priority` and `dueDate`, and to ignore every other field. Validation still runs first (commit `3c2dea8`).

**What I verified:**
- [ ] `npm test` in `backend/`: "the user field cannot be changed on update" passes.
- [ ] Send `PUT /api/tasks/:id` with `user` set to another account's id, and confirm the task still belongs to the original owner.
- Not checked: the test was not run against the code from before the fix.

### 2. Fix the search regex crash

**What Code0 did:** Searching for `(` in `GET /api/tasks` returned a 500, because the search text went into a MongoDB `$regex` unescaped. Code0 added an `escapeRegex` helper and used it for both the title and description searches (commit `3c2dea8`).

**What I verified:**
- [ ] `npm test`: "searching for '(' returns 200 and matches literally" passes.
- [ ] In the app, search for `(`, `[` and `.` and confirm each gives a normal result.
- Not checked: the test was not run against the code from before the fix.

### 3. Add the API test suite

**What Code0 did:** Code0 wrote a plan with four tasks, which I approved. It added Jest, Supertest and `mongodb-memory-server` to the backend, an `npm test` script, and `backend/tests/api.test.js`. `server.js` already exported `app` without starting a server, so it needed no change (commit `d9c5027`).

**What I verified:**
- [ ] `npm test` in `backend/`: 10 of 10 tests pass.
- [ ] `npm test` passes on a second machine, which also checks the first-run MongoDB download.

### 4. Small UI and config fixes

**What Code0 did** (commit `01d5983`):
- The navbar greeting changes with the time of day (morning, afternoon or evening).
- The browser tab title is `TaskFlow`.
- `backend/.env.example` and `frontend/.env.example` were added with placeholder values.
- Prettier was added as a dev dependency in both packages.
- The oxlint warnings in `EditTask.jsx` and `Tasks.jsx` were fixed.
- Both `findOneAndUpdate` calls use `returnDocument: 'after'` instead of `new: true`.

**What I verified:**
- [ ] `npm run lint` in `frontend/`: no warnings in `EditTask.jsx` or `Tasks.jsx`. The one remaining warning is in `AuthContext.jsx`.
- [ ] `npm run build` in `frontend/` succeeds.
- [ ] The greeting is right at different times of day, and the browser tab says `TaskFlow`.

### 5. Prettier reformat

**What Code0 did:** Added a `.prettierrc` and `format` scripts to `backend/` and `frontend/`, and reformatted the JavaScript, JSX and CSS source (commit `3c2dea8`). Prettier was then added as a dev dependency in both packages (commit `01d5983`). The remaining backend files were formatted in a follow-up commit (`b5cf9fe`).

**What I verified:**
- [ ] `npx prettier --check .` in `backend/` reports that all files use the Prettier style.
- [ ] `npx prettier --check src index.html` in `frontend/` reports that all files use the Prettier style.
- [ ] Review the reformat diff and confirm it changes formatting only, not behaviour.

### 6. Authentication API and route protection

**What Code0 did** (original build): Added `POST /api/auth/register` and `POST /api/auth/login`. Passwords are hashed with bcrypt (12 rounds), and login returns a JWT that expires after `JWT_EXPIRE`. The `protect` middleware checks the bearer token on every task route and loads `req.user`. The frontend stores the token and adds it to every request (`backend/controllers/authController.js`, `backend/middleware/authMiddleware.js`, `frontend/src/services/api.js`).

**What I verified:**
- [ ] `npm test`: the register and login tests pass, including the 409 for a duplicate email and the 401 for a wrong password.
- [ ] A request to `GET /api/tasks` without a token returns 401.
- [ ] Register, log in and log out in the app, and confirm that the private pages redirect to `/login` when signed out.

### 7. Task API (create, read, update, delete)

**What Code0 did** (original build): Added the task endpoints under `/api/tasks`. Every query is scoped to `req.user._id`, so a user can only see or change their own tasks, and another user's task returns 404. Input is validated before saving (title required and at most 100 characters, description at most 1000, valid due date). Mongoose errors are mapped to clear 400 and 409 responses by `errorMiddleware.js` (`backend/controllers/taskController.js`, `backend/routes/taskRoutes.js`).

**What I verified:**
- [ ] `npm test`: the create, list, get, update and delete test passes.
- [ ] `npm test`: the cross-user test passes, so another user's task returns 404 for read, edit and delete.
- [ ] Create, edit, complete and delete a task in the app, and confirm each change shows up after a page reload.

## Known limitations

- **Token storage:** the JWT is kept in `localStorage` (`frontend/src/context/AuthContext.jsx`, `frontend/src/services/api.js`). Any script running on the page can read it. An httpOnly cookie would be safer.
- **No server-side logout:** JWTs are stateless, so a token stays valid until it expires (`JWT_EXPIRE`, 7 days by default), even after the user logs out.
- **Expired or invalid tokens are not handled globally:** `services/api.js` only adds the header and has no response handler for 401. A user with an expired token sees error toasts until they log out.
- **Dashboard task cards:** the "Recent tasks" cards on the dashboard get no-op handlers for complete and delete (`pages/Dashboard.jsx`). Edit works there, but complete and delete do nothing. They work on the My tasks page.
- **Register does not sign in:** after registering, the user is sent to the login page.
- **Dev proxy and port mismatch:** `frontend/vite.config.js` forwards `/api` to `localhost:5001`, but the backend defaults to `PORT=5000`. The setup above avoids this by setting `VITE_API_URL`.
- **No rate limiting** on login or registration.
- **No pagination:** `GET /api/tasks` returns every matching task for the user.
- **Search is a regex scan** over title and description with no index. It is fine for small lists and will slow down on large ones.
- **Every update needs a title:** `PUT /api/tasks/:id` validates the whole body, so a partial update without `title` returns 400.
- **No email verification, password reset or password change.**
- **Deployment:** `netlify.toml` only sets the SPA fallback to `index.html`. The API has to be hosted separately, with `VITE_API_URL` pointing at it and `CLIENT_URL` allowing the frontend's origin.
- **Test setup:** the first `npm test` needs internet access to download a MongoDB binary.
- **Lint:** one oxlint warning remains in `frontend/src/context/AuthContext.jsx` (it exports a hook next to the provider).
- **Frontend README:** `frontend/README.md` is still the Vite template text.
