"use client";

import { useState, useEffect } from "react";
import axios from "axios";

const API = "https://task-manager-e7y1.onrender.com/api/tasks/";

export default function Home() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [filter, setFilter] = useState("all");
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const res = await axios.get(API);
      setTasks(res.data);
      setError("");
    } catch {
      setError("Cannot connect to backend. Is Django running on port 8000?");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const addTask = async () => {
    if (!title.trim()) return;
    await axios.post(API, { title });
    setTitle("");
    load();
  };

  const toggleTask = async (t) => {
    await axios.patch(`${API}${t.id}/`, { completed: !t.completed });
    load();
  };

  const deleteTask = async (id) => {
    await axios.delete(`${API}${id}/`);
    load();
  };

  const saveEdit = async (id) => {
    if (!editText.trim()) return;
    await axios.patch(`${API}${id}/`, { title: editText });
    setEditId(null);
    load();
  };

  const shown = tasks.filter((t) =>
    filter === "all" ? true : filter === "done" ? t.completed : !t.completed
  );

  return (
    <main className="container">
      <h1>Task Manager</h1>

      {error && <p className="error">{error}</p>}

      <div className="row">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addTask()}
          placeholder="Add a new task..."
        />
        <button className="primary" onClick={addTask}>
          Add
        </button>
      </div>

      <div className="filters">
        {["all", "pending", "done"].map((f) => (
          <button
            key={f}
            className={filter === f ? "active" : ""}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      <ul>
        {shown.map((t) => (
          <li key={t.id}>
            <input
              type="checkbox"
              checked={t.completed}
              onChange={() => toggleTask(t)}
            />

            {editId === t.id ? (
              <input
                className="edit"
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && saveEdit(t.id)}
                autoFocus
              />
            ) : (
              <span className={t.completed ? "done" : ""}>{t.title}</span>
            )}

            {editId === t.id ? (
              <button onClick={() => saveEdit(t.id)}>Save</button>
            ) : (
              <button
                onClick={() => {
                  setEditId(t.id);
                  setEditText(t.title);
                }}
              >
                Edit
              </button>
            )}
            <button className="danger" onClick={() => deleteTask(t.id)}>
              Delete
            </button>
          </li>
        ))}
      </ul>

      {shown.length === 0 && !error && <p className="empty">No tasks yet.</p>}

      <p className="count">
        {tasks.filter((t) => !t.completed).length} pending /{" "}
        {tasks.length} total
      </p>
    </main>
  );
}
