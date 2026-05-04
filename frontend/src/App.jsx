import { useEffect, useRef, useState } from "react";
import TaskForm from "./components/TaskForm.jsx";
import TaskList from "./components/TaskList.jsx";
import StatsBar from "./components/StatsBar.jsx";
import * as taskApi from "./api/tasks.js";

const errMsg = (err, fallback) =>
  err?.response?.data?.error || err?.response?.data?.message || fallback;

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const errorTimer = useRef(null);

  const flashError = (msg) => {
    setError(msg);
    if (errorTimer.current) clearTimeout(errorTimer.current);
    errorTimer.current = setTimeout(() => setError(""), 3000);
  };

  useEffect(() => {
    const load = async () => {
      try {
        const data = await taskApi.fetchTasks();
        setTasks(data);
      } catch (err) {
        flashError(errMsg(err, "Failed to load tasks"));
      } finally {
        setLoading(false);
      }
    };
    load();
    return () => {
      if (errorTimer.current) clearTimeout(errorTimer.current);
    };
  }, []);

  const handleAdd = async (title) => {
    const tempId = `temp-${Date.now()}`;
    const optimistic = {
      _id: tempId,
      title,
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setTasks((prev) => [optimistic, ...prev]);
    try {
      const saved = await taskApi.createTask(title);
      setTasks((prev) => prev.map((t) => (t._id === tempId ? saved : t)));
    } catch (err) {
      setTasks((prev) => prev.filter((t) => t._id !== tempId));
      flashError(errMsg(err, "Failed to add task"));
    }
  };

  const handleToggle = async (id) => {
    const before = tasks;
    setTasks((prev) =>
      prev.map((t) => (t._id === id ? { ...t, completed: !t.completed } : t))
    );
    try {
      const saved = await taskApi.toggleTask(id);
      setTasks((prev) => prev.map((t) => (t._id === id ? saved : t)));
    } catch (err) {
      setTasks(before);
      flashError(errMsg(err, "Failed to toggle task"));
    }
  };

  const handleUpdate = async (id, payload) => {
    const before = tasks;
    setTasks((prev) =>
      prev.map((t) => (t._id === id ? { ...t, ...payload } : t))
    );
    try {
      const saved = await taskApi.updateTask(id, payload);
      setTasks((prev) => prev.map((t) => (t._id === id ? saved : t)));
    } catch (err) {
      setTasks(before);
      flashError(errMsg(err, "Failed to update task"));
    }
  };

  const handleDelete = async (id) => {
    const before = tasks;
    setTasks((prev) => prev.filter((t) => t._id !== id));
    try {
      await taskApi.deleteTask(id);
    } catch (err) {
      setTasks(before);
      flashError(errMsg(err, "Failed to delete task"));
    }
  };

  return (
    <div className="page">
      <aside className="poster poster-left" aria-hidden="true">
        <div className="poster-card poster-card-1">
          <span className="poster-emoji">✨</span>
          <p className="poster-quote">Small steps every day.</p>
          <p className="poster-author">— keep going</p>
        </div>
        <div className="poster-card poster-card-2">
          <span className="poster-emoji">🚀</span>
          <p className="poster-quote">Done is better than perfect.</p>
          <p className="poster-author">— ship it</p>
        </div>
        <div className="poster-card poster-card-3">
          <span className="poster-emoji">🌱</span>
          <p className="poster-quote">Progress, not perfection.</p>
          <p className="poster-author">— grow daily</p>
        </div>
      </aside>

      <div className="container">
        <header>
          <h1>Task Tracker</h1>
          <p className="subtitle">A simple full-stack task manager</p>
        </header>

        <div className="card">
          <TaskForm onAdd={handleAdd} />

          {error && <div className="error">{error}</div>}

          {loading ? (
            <div className="loading">
              <span className="spinner" aria-hidden="true" />
              <span>Loading tasks...</span>
            </div>
          ) : (
            <TaskList
              tasks={tasks}
              onToggle={handleToggle}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          )}

          <StatsBar tasks={tasks} />
        </div>
      </div>

      <aside className="poster poster-right" aria-hidden="true">
        <div className="poster-card poster-card-4">
          <span className="poster-emoji">⭐</span>
          <p className="poster-quote">Dream it. Plan it. Do it.</p>
          <p className="poster-author">— take action</p>
        </div>
        <div className="poster-card poster-card-5">
          <span className="poster-emoji">💪</span>
          <p className="poster-quote">One task at a time.</p>
          <p className="poster-author">— stay focused</p>
        </div>
        <div className="poster-card poster-card-6">
          <span className="poster-emoji">🔥</span>
          <p className="poster-quote">You got this!</p>
          <p className="poster-author">— believe</p>
        </div>
      </aside>
    </div>
  );
}
