# TaskFlow — Team Task Manager

A full-stack collaborative task management application built with React, Node.js/Express, and MongoDB.

## Live Demo
> Deploy URL here after Railway deployment

## Features
- JWT authentication with role-based access (Admin / Member)
- Create projects — creator becomes Admin automatically
- Admin can add/remove members from projects
- Task management with title, description, due date, priority (Low/Medium/High)
- Task statuses: To Do → In Progress → Done
- Role-based permissions: Admins manage all tasks; Members update only their assigned tasks
- Dashboard with stats: total tasks, by status, overdue count, tasks per user
- Kanban board view per project

## Tech Stack
- **Frontend**: React 18, React Router v6, Axios, Vite
- **Backend**: Node.js, Express.js (ESM), Mongoose
- **Database**: MongoDB Atlas
- **Auth**: JWT (7-day expiry), bcryptjs
- **Deployment**: Railway

## Project Structure
```
taskflow/
├── backend/
│   ├── config/db.js          # MongoDB connection
│   ├── controllers/          # Route logic separated from routing
│   │   ├── authController.js
│   │   ├── projectController.js
│   │   ├── taskController.js
│   │   └── dashboardController.js
│   ├── middleware/auth.js    # JWT protect + adminOnly guards
│   ├── models/               # Mongoose schemas
│   │   ├── User.js
│   │   ├── Project.js
│   │   └── Task.js
│   ├── routes/               # Express routers
│   │   ├── auth.js
│   │   ├── projects.js
│   │   ├── tasks.js
│   │   └── dashboard.js
│   ├── server.js             # Entry point
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── context/AuthContext.jsx
    │   ├── components/Layout.jsx
    │   ├── pages/
    │   │   ├── AuthPage.jsx
    │   │   ├── Dashboard.jsx
    │   │   └── ProjectPage.jsx
    │   ├── utils/api.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── styles.css
    └── index.html
```

## Local Setup

### Backend
```bash
cd backend
npm install
cp .env.example .env
# Fill in MONGO_URI and JWT_SECRET
npm run dev
```

### Frontend
```bash
cd frontend
npm install
# Create .env.local:
# VITE_API_URL=http://localhost:5000/api/v1
npm run dev
```

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/v1/auth/register | — | Register user |
| POST | /api/v1/auth/login | — | Login |
| GET  | /api/v1/auth/me | ✓ | Current user |
| GET  | /api/v1/projects | ✓ | List user's projects |
| POST | /api/v1/projects | ✓ | Create project |
| GET  | /api/v1/projects/:id | ✓ | Get project |
| POST | /api/v1/projects/:id/members | Admin | Add member |
| DELETE | /api/v1/projects/:id/members/:uid | Admin | Remove member |
| POST | /api/v1/tasks | ✓ | Create task |
| GET  | /api/v1/tasks/project/:id | ✓ | Get project tasks |
| PUT  | /api/v1/tasks/:id | ✓ | Update task |
| DELETE | /api/v1/tasks/:id | Admin | Delete task |
| GET  | /api/v1/dashboard/stats | ✓ | Dashboard stats |

## Deployment (Railway)

1. Push code to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Add a MongoDB plugin or connect MongoDB Atlas via env vars
4. Set environment variables for backend service:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `CLIENT_URL` (frontend Railway URL)
5. Set for frontend service:
   - `VITE_API_URL` (backend Railway URL + `/api/v1`)
6. Both services deploy automatically on push
