import { useEffect, useRef, useState } from "react";

export default function TaskItem({ task, onToggle, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);
  const editRef = useRef(null);

  useEffect(() => {
    if (editing) {
      editRef.current?.focus();
      editRef.current?.select();
    }
  }, [editing]);

  const startEdit = () => {
    setDraft(task.title);
    setEditing(true);
  };

  const cancelEdit = () => {
    setDraft(task.title);
    setEditing(false);
  };

  const saveEdit = () => {
    const trimmed = draft.trim();
    if (!trimmed) {
      cancelEdit();
      return;
    }
    if (trimmed !== task.title) {
      onUpdate(task._id, { title: trimmed });
    }
    setEditing(false);
  };

  const handleKey = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      saveEdit();
    } else if (e.key === "Escape") {
      e.preventDefault();
      cancelEdit();
    }
  };

  const handleDelete = () => {
    if (window.confirm(`Delete "${task.title}"?`)) {
      onDelete(task._id);
    }
  };

  return (
    <li className={`task-item${task.completed ? " is-completed" : ""}`}>
      <input
        type="checkbox"
        className="task-check"
        checked={!!task.completed}
        onChange={() => onToggle(task._id)}
        aria-label={`Mark "${task.title}" ${task.completed ? "incomplete" : "complete"}`}
      />

      <div className="task-info">
        {editing ? (
          <input
            ref={editRef}
            className="task-edit-input"
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKey}
            onBlur={saveEdit}
          />
        ) : (
          <span className="task-title">{task.title}</span>
        )}
        <span className="task-date">
          {new Date(task.createdAt).toLocaleString()}
        </span>
      </div>

      <div className="task-actions">
        {editing ? (
          <>
            <button className="btn-save" onMouseDown={(e) => e.preventDefault()} onClick={saveEdit}>
              Save
            </button>
            <button className="btn-cancel" onMouseDown={(e) => e.preventDefault()} onClick={cancelEdit}>
              Cancel
            </button>
          </>
        ) : (
          <>
            <button className="btn-edit" onClick={startEdit} disabled={task.completed}>
              Edit
            </button>
            <button className="btn-delete" onClick={handleDelete} aria-label={`Delete ${task.title}`}>
              Delete
            </button>
          </>
        )}
      </div>
    </li>
  );
}
