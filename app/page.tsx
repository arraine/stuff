"use client";

import { useEffect, useMemo, useState } from "react";

type Task = {
  id: string;
  title: string;
  notes: string;
  category: string;
  scheduledFor: string;
  completed: boolean;
};

type Filter = "all" | "active" | "completed" | "scheduled";

const STORAGE_KEY = "scheduled-todo-app";

const initialTasks: Task[] = [
  {
    id: "1",
    title: "Map out landing page copy",
    notes: "Keep the hero short and outcome-focused.",
    category: "Work",
    scheduledFor: "2026-03-20T10:00",
    completed: false
  },
  {
    id: "2",
    title: "Prep groceries for the week",
    notes: "Plan lunches before heading out.",
    category: "Personal",
    scheduledFor: "2026-03-20T18:30",
    completed: false
  },
  {
    id: "3",
    title: "Send design feedback",
    notes: "Focus on mobile spacing and CTA hierarchy.",
    category: "Work",
    scheduledFor: "",
    completed: true
  }
];

function formatSchedule(value: string) {
  if (!value) {
    return "No time scheduled";
  }

  const date = new Date(value);

  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(date);
}

function isUpcoming(value: string) {
  if (!value) {
    return false;
  }

  return new Date(value).getTime() >= Date.now();
}

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [category, setCategory] = useState("General");
  const [scheduledFor, setScheduledFor] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);

    if (saved) {
      setTasks(JSON.parse(saved) as Task[]);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    return tasks
      .filter((task) => {
        if (filter === "active") {
          return !task.completed;
        }

        if (filter === "completed") {
          return task.completed;
        }

        if (filter === "scheduled") {
          return Boolean(task.scheduledFor);
        }

        return true;
      })
      .filter((task) => {
        const query = search.trim().toLowerCase();

        if (!query) {
          return true;
        }

        return [task.title, task.notes, task.category].some((field) =>
          field.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        if (!a.scheduledFor && !b.scheduledFor) {
          return Number(a.completed) - Number(b.completed);
        }

        if (!a.scheduledFor) {
          return 1;
        }

        if (!b.scheduledFor) {
          return -1;
        }

        return new Date(a.scheduledFor).getTime() - new Date(b.scheduledFor).getTime();
      });
  }, [filter, search, tasks]);

  const stats = useMemo(() => {
    const completed = tasks.filter((task) => task.completed).length;
    const scheduled = tasks.filter((task) => task.scheduledFor).length;
    const upcoming = tasks.filter((task) => !task.completed && isUpcoming(task.scheduledFor)).length;

    return {
      total: tasks.length,
      completed,
      scheduled,
      upcoming
    };
  }, [tasks]);

  function resetForm() {
    setTitle("");
    setNotes("");
    setCategory("General");
    setScheduledFor("");
    setEditingId(null);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) {
      return;
    }

    const taskPayload: Task = {
      id: editingId ?? crypto.randomUUID(),
      title: title.trim(),
      notes: notes.trim(),
      category: category.trim() || "General",
      scheduledFor,
      completed: false
    };

    setTasks((currentTasks) => {
      if (editingId) {
        return currentTasks.map((task) =>
          task.id === editingId ? { ...task, ...taskPayload, completed: task.completed } : task
        );
      }

      return [taskPayload, ...currentTasks];
    });

    resetForm();
  }

  function toggleTask(id: string) {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  }

  function deleteTask(id: string) {
    setTasks((currentTasks) => currentTasks.filter((task) => task.id !== id));

    if (editingId === id) {
      resetForm();
    }
  }

  function startEdit(task: Task) {
    setEditingId(task.id);
    setTitle(task.title);
    setNotes(task.notes);
    setCategory(task.category);
    setScheduledFor(task.scheduledFor);
  }

  return (
    <main className="page-shell">
      <div className="sparkle-field" aria-hidden="true">
        <span className="sparkle sparkle-one" />
        <span className="sparkle sparkle-two" />
        <span className="sparkle sparkle-three" />
        <span className="sparkle sparkle-four" />
      </div>

      <section className="hero">
        <div>
          <p className="eyebrow">Scheduled To-Do List</p>
          <h1>Plan tasks with enough structure to actually follow through.</h1>
          <p className="hero-copy">
            Add work, schedule it for a real time, and filter your list without losing the bigger
            picture.
          </p>
        </div>

        <div className="stats-grid">
          <article className="stat-card">
            <span>Total tasks</span>
            <strong>{stats.total}</strong>
          </article>
          <article className="stat-card">
            <span>Upcoming</span>
            <strong>{stats.upcoming}</strong>
          </article>
          <article className="stat-card">
            <span>Scheduled</span>
            <strong>{stats.scheduled}</strong>
          </article>
          <article className="stat-card">
            <span>Completed</span>
            <strong>{stats.completed}</strong>
          </article>
        </div>
      </section>

      <section className="app-grid">
        <div className="panel">
          <div className="panel-heading">
            <h2>{editingId ? "Edit task" : "Add a task"}</h2>
            <p>Capture what needs doing, when it should happen, and where it belongs.</p>
          </div>

          <form className="task-form" onSubmit={handleSubmit}>
            <label>
              Task title
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Prepare sprint notes"
                required
              />
            </label>

            <label>
              Notes
              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Optional context, checklist, or next step"
                rows={4}
              />
            </label>

            <div className="field-row">
              <label>
                Category
                <input
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  placeholder="Work"
                />
              </label>

              <label>
                Schedule
                <input
                  type="datetime-local"
                  value={scheduledFor}
                  onChange={(event) => setScheduledFor(event.target.value)}
                />
              </label>
            </div>

            <div className="button-row">
              <button type="submit" className="primary-button">
                {editingId ? "Save changes" : "Add task"}
              </button>

              <button type="button" className="secondary-button" onClick={resetForm}>
                Clear
              </button>
            </div>
          </form>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <h2>Task board</h2>
            <p>Filter by momentum, completion, or tasks that already have time on the calendar.</p>
          </div>

          <div className="toolbar">
            <div className="filter-row">
              {(["all", "active", "scheduled", "completed"] as Filter[]).map((value) => (
                <button
                  key={value}
                  type="button"
                  className={filter === value ? "filter-chip active" : "filter-chip"}
                  onClick={() => setFilter(value)}
                >
                  {value}
                </button>
              ))}
            </div>

            <input
              className="search-input"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search tasks or categories"
            />
          </div>

          <div className="task-list">
            {filteredTasks.length === 0 ? (
              <div className="empty-state">
                <h3>No matching tasks</h3>
                <p>Try another filter or add a new task to get this list moving again.</p>
              </div>
            ) : (
              filteredTasks.map((task) => (
                <article key={task.id} className={task.completed ? "task-card done" : "task-card"}>
                  <div className="task-main">
                    <button
                      type="button"
                      className={task.completed ? "status-toggle checked" : "status-toggle"}
                      onClick={() => toggleTask(task.id)}
                      aria-label={`Mark ${task.title} as ${
                        task.completed ? "incomplete" : "complete"
                      }`}
                    >
                      <span />
                    </button>

                    <div>
                      <div className="task-meta">
                        <span className="category-pill">{task.category}</span>
                        <span className="schedule-pill">{formatSchedule(task.scheduledFor)}</span>
                      </div>
                      <h3>{task.title}</h3>
                      {task.notes ? <p>{task.notes}</p> : null}
                    </div>
                  </div>

                  <div className="task-actions">
                    <button type="button" className="text-button" onClick={() => startEdit(task)}>
                      Edit
                    </button>
                    <button type="button" className="text-button danger" onClick={() => deleteTask(task.id)}>
                      Delete
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
