# Task Manager

A simple full-stack task manager built with **React**, **Node.js / Express**, and **MongoDB**. It was built as a hands-on project for learning how a frontend, a backend, and a database fit together, and as a base for learning Docker.

## Features

- Create, edit, delete, and list tasks
- Each task has a title, description, priority (low / medium / high), status (todo / doing / done), and an optional due date
- Filter tasks by status and priority
- Search tasks by title
- Change a task's status directly from its card
- RTL-friendly UI (Persian labels)

## Tech Stack

| Layer    | Technology                          |
| -------- | ----------------------------------- |
| Frontend | React, Vite                         |
| Backend  | Node.js, Express, Mongoose          |
| Database | MongoDB 7                           |

## Architecture

```
Browser (React, :5173)
        │  fetch("/api/tasks")
        ▼
Vite dev proxy  (removes the /api prefix)
        │
        ▼
Express API (:5000)  ── Mongoose ──►  MongoDB (:27017)
```

The frontend never talks to the database directly. It sends JSON requests to the REST API, and the backend validates the data and reads or writes MongoDB.

During development, the Vite dev server proxies `/api/*` to the backend, so the browser only talks to one origin and no CORS configuration is needed.

## Project Structure

```
task-manager/
├── backend/
│   ├── models/Task.js        # Mongoose schema
│   ├── routes/tasks.js       # CRUD routes
│   ├── server.js             # App entry point
│   ├── package.json
│   └── .env                  # Local config (not committed)
└── frontend/
    ├── src/
    │   ├── App.jsx           # Main UI and API calls
    │   └── App.css
    ├── vite.config.js        # Dev proxy configuration
    └── package.json
```

## API Reference

| Method | Endpoint      | Description                      |
| ------ | ------------- | -------------------------------- |
| GET    | `/tasks`      | List tasks (supports filters)    |
| POST   | `/tasks`      | Create a task                    |
| PUT    | `/tasks/:id`  | Update a task                    |
| DELETE | `/tasks/:id`  | Delete a task                    |
| GET    | `/health`     | Health check                     |

**Query parameters for `GET /tasks`:** `status`, `priority`, `search`

Example: `GET /tasks?status=done&priority=high&search=report`

**Task object:**

```json
{
  "_id": "665f1c...",
  "title": "Write report",
  "description": "Quarterly summary",
  "priority": "high",
  "status": "todo",
  "dueDate": "2026-12-20T00:00:00.000Z",
  "createdAt": "2026-12-01T10:00:00.000Z",
  "updatedAt": "2026-12-01T10:00:00.000Z"
}
```

## Getting Started (Local, without Docker)

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer
- MongoDB running locally, or Docker to start one quickly

### 1. Start MongoDB

The quickest way is a throwaway container:

```bash
docker run -d --name mongo-dev -p 27017:27017 mongo:7
```

### 2. Run the backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```
PORT=5000
MONGO_URL=mongodb://localhost:27017/taskdb
```

Start the server:

```bash
npm run dev
```

Check that it works by opening `http://localhost:5000/health`. You should see `{"ok":true}`.

### 3. Run the frontend

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## Environment Variables

| Variable    | Description                    | Example                              |
| ----------- | ------------------------------ | ------------------------------------ |
| `PORT`      | Port the API listens on        | `5000`                               |
| `MONGO_URL` | MongoDB connection string      | `mongodb://localhost:27017/taskdb`   |

## Roadmap

- [x] Task CRUD with filtering and search
- [ ] Dockerize the frontend (multi-stage build + nginx)
- [ ] Dockerize the backend
- [ ] Docker Compose with a MongoDB container and a persistent volume
- [ ] User registration and login (JWT) so each user sees only their own tasks
- [ ] Categories and pagination

## License

MIT
