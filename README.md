# SWYNEX-Frontend-Integration

**Task 3 – Frontend Integration | SWYNEX Internship**

A full-stack student/task management application built with React + Vite (frontend) and Node.js + Express + MongoDB (backend).

---

## Project Structure

```
frontend (this repo)/
├── src/
│   ├── components/
│   │   ├── Sidebar.jsx         — Left navigation sidebar
│   │   ├── Navbar.jsx          — Top bar with page title
│   │   ├── DashboardCard.jsx   — Animated stat cards
│   │   ├── TaskTable.jsx       — Task list table + mobile cards
│   │   ├── TaskForm.jsx        — Add / Edit task modal form
│   │   ├── Loading.jsx         — Loading spinner
│   │   ├── ErrorMessage.jsx    — Error state with retry
│   │   ├── ConfirmDialog.jsx   — Delete confirmation modal
│   │   └── Toast.jsx           — Success/error notifications
│   ├── pages/
│   │   ├── Login.jsx           — Login page
│   │   ├── Register.jsx        — Registration page
│   │   ├── Dashboard.jsx       — Summary dashboard
│   │   └── Tasks.jsx           — Full task management
│   ├── services/
│   │   ├── api.js              — Axios instance (auto-attaches JWT)
│   │   ├── authService.js      — Login / Register / GetMe API calls
│   │   └── taskService.js      — All task CRUD API calls
│   ├── context/
│   │   └── AuthContext.jsx     — Global auth state (login/logout)
│   ├── App.jsx                 — Routes + layout
│   ├── main.jsx                — React entry point
│   └── index.css               — Tailwind base styles
├── .env                        — Your local env variables (not in git)
├── .env.example                — Template for env variables
├── package.json
└── vite.config.js

backend (separate folder)/
└── sWYNEX-Backend-API-and-Database/backend/
```

---

## Tech Stack

| Layer     | Technology                              |
|-----------|-----------------------------------------|
| Frontend  | React 18, Vite 5                        |
| Styling   | Tailwind CSS 3                          |
| Animation | Framer Motion                           |
| Icons     | Lucide React                            |
| HTTP      | Axios                                   |
| Routing   | React Router DOM v6                     |
| Backend   | Node.js, Express, MongoDB (Mongoose)    |
| Auth      | JWT (JSON Web Token)                    |

---

## How Frontend Talks to Backend

1. User logs in → frontend calls `POST /api/auth/login`
2. Backend returns a JWT token
3. Token is saved in `localStorage`
4. Every subsequent API call automatically includes `Authorization: Bearer <token>` (via Axios interceptor in `src/services/api.js`)
5. Backend verifies the token and returns the user's own tasks

---

## API Endpoints Used

| Method | Endpoint              | Purpose                     |
|--------|-----------------------|-----------------------------|
| POST   | /api/auth/register    | Create new account          |
| POST   | /api/auth/login       | Login and get JWT token      |
| GET    | /api/auth/me          | Get logged-in user profile  |
| GET    | /api/tasks            | Get all tasks (with filters)|
| GET    | /api/tasks/summary    | Dashboard stats             |
| POST   | /api/tasks            | Create a task               |
| PUT    | /api/tasks/:id        | Update a task               |
| DELETE | /api/tasks/:id        | Delete a task               |

---

## Installation & Running

### Step 1 — Start the Backend

```bash
cd "C:\Users\Mrunal\Downloads\sWYNEX-Backend-API-and-Database\backend"
npm run dev
```

Backend will run at: http://localhost:5000

Make sure your `.env` file has a valid `MONGODB_URI` and `JWT_SECRET`.

### Step 2 — Start the Frontend

```bash
cd "C:\Users\Mrunal\Downloads\New folder (2)"
npm run dev
```

Frontend will run at: http://localhost:5173

### Step 3 — Open in Browser

Go to: **http://localhost:5173**

Register a new account, then start adding tasks.

---

## Environment Variables

Copy `.env.example` to `.env` and fill in:

```
VITE_API_BASE_URL=http://localhost:5000
```

---

## Features

- Register / Login with JWT authentication
- Dashboard with 7 live stats from the backend
- Add, Edit, Delete tasks (all connected to real API)
- Search tasks by title
- Filter by Priority (Low / Medium / High)
- Filter by Status (Pending / In Progress / Completed)
- Pagination
- Loading spinners on every API call
- Error messages with Retry button
- Empty state when no tasks exist
- Delete confirmation dialog
- Success/error toast notifications
- Responsive layout (mobile, tablet, desktop)
- Animated cards, modals, table rows (Framer Motion)

---

## Testing Checklist

- [ ] Register a new account
- [ ] Log in with that account
- [ ] Dashboard shows correct counts
- [ ] Add a new task (all fields)
- [ ] Task appears in the task list
- [ ] Edit the task and save changes
- [ ] Search works (try typing the task title)
- [ ] Priority filter works
- [ ] Status filter works
- [ ] Delete a task (confirm dialog appears first)
- [ ] Dashboard counts update after changes
- [ ] Log out and log back in
- [ ] Stop the backend — connection error shown with Retry button
