# Task Tracker App

A production-ready full-stack task tracker built with **React (Vite) + Node.js/Express + MongoDB Atlas**.

## Features

- Add a task
- View all tasks (newest first)
- Delete a task
- Each task stores `id`, `title`, and `createdAt` timestamp

---

## Project Structure

```
Deployment/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── taskController.js
│   ├── middleware/
│   │   └── errorHandler.js
│   ├── models/
│   │   └── Task.js
│   ├── routes/
│   │   └── taskRoutes.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── taskApi.js
    │   ├── components/
    │   │   ├── TaskForm.jsx
    │   │   └── TaskList.jsx
    │   ├── App.jsx
    │   ├── config.js
    │   ├── main.jsx
    │   └── styles.css
    ├── .env.example
    ├── .gitignore
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## Prerequisites

- **Node.js** v18 or newer
- **npm** v9 or newer
- A **MongoDB Atlas** account with a cluster + connection string  
  (a local MongoDB instance also works — just point `MONGO_URI` to `mongodb://127.0.0.1:27017/task_tracker`)

---

## 1. Setup the Backend

```bash
cd backend
npm install
```

Create a `.env` file in `backend/` (copy from `.env.example`):

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-host>/task_tracker?retryWrites=true&w=majority
```

Run the backend:

```bash
# development (auto-reload)
npm run dev

# production
npm start
```

The API is now running at **http://localhost:5000**.

### REST Endpoints

| Method | Endpoint          | Description       |
| ------ | ----------------- | ----------------- |
| GET    | `/api/tasks`      | List all tasks    |
| POST   | `/api/tasks`      | Create a new task |
| DELETE | `/api/tasks/:id`  | Delete a task     |

---

## 2. Setup the Frontend

Open a new terminal:

```bash
cd frontend
npm install
```

Create a `.env` file in `frontend/` (copy from `.env.example`):

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Run the frontend:

```bash
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## 3. Production Build (Frontend)

```bash
cd frontend
npm run build
npm run preview
```

The build output is generated in `frontend/dist/` and can be served from any static host.

---

## Notes

- CORS is enabled on the backend so the frontend can call it from a different origin.
- All API calls use `async/await` with centralized error handling.
- The frontend stores its API base URL in `src/config.js`, configurable via `VITE_API_BASE_URL`.
- MongoDB documents use `_id` (ObjectId), exposed to the frontend as the task `id`.
