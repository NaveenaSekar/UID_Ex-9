import React, { useEffect, useMemo, useState } from "react";
import "./App.css";

function App() {
  const [todos, setTodos] = useState([]);
  const [newTodoText, setNewTodoText] = useState("");
  const [filter, setFilter] = useState("all"); // all | active | completed
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");

  // Load from localStorage once
  useEffect(() => {
    try {
      const stored = localStorage.getItem("todos");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) setTodos(parsed);
      }
    } catch (_err) {
      // Ignore malformed storage
    }
  }, []);

  // Persist to localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem("todos", JSON.stringify(todos));
    } catch (_err) {
      // Ignore quota/storage errors
    }
  }, [todos]);

  const remainingCount = useMemo(
    () => todos.filter((t) => !t.completed).length,
    [todos]
  );

  const visibleTodos = useMemo(() => {
    if (filter === "active") return todos.filter((t) => !t.completed);
    if (filter === "completed") return todos.filter((t) => t.completed);
    return todos;
  }, [todos, filter]);

  function handleAddTodo(e) {
    e.preventDefault();
    const text = newTodoText.trim();
    if (!text) return;
    const newTodo = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      text,
      completed: false
    };
    setTodos((prev) => [newTodo, ...prev]);
    setNewTodoText("");
  }

  function handleToggleTodo(id) {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  }

  function handleDeleteTodo(id) {
    setTodos((prev) => prev.filter((t) => t.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setEditingText("");
    }
  }

  function handleStartEdit(todo) {
    setEditingId(todo.id);
    setEditingText(todo.text);
  }

  function handleSaveEdit(e) {
    e.preventDefault();
    const text = editingText.trim();
    if (!text) return;
    setTodos((prev) => prev.map((t) => (t.id === editingId ? { ...t, text } : t)));
    setEditingId(null);
    setEditingText("");
  }

  function handleCancelEdit() {
    setEditingId(null);
    setEditingText("");
  }

  function handleClearCompleted() {
    setTodos((prev) => prev.filter((t) => !t.completed));
  }

  function handleToggleAll() {
    const allCompleted = todos.length > 0 && todos.every((t) => t.completed);
    setTodos((prev) => prev.map((t) => ({ ...t, completed: !allCompleted })));
  }

  return (
    <div className="App">
      <div className="container">
        <h1 className="app-title">To-Do List</h1>

        <div className="form-section">
          <h2 className="section-title">Add Task</h2>
          <form onSubmit={handleAddTodo} className="item-form">
            <div className="form-group">
              <label htmlFor="newTodo" className="form-label">Task</label>
              <input
                id="newTodo"
                name="newTodo"
                type="text"
                value={newTodoText}
                onChange={(e) => setNewTodoText(e.target.value)}
                className="form-input"
                placeholder="e.g., Buy groceries"
                autoComplete="off"
              />
            </div>
            <button type="submit" className="btn btn-submit">Add</button>
          </form>
        </div>

        <div className="list-section">
          <h2 className="section-title">Tasks</h2>

          <div className="items-list" style={{ gap: 12 }}>
            <div className="item-card">
              <div className="item-quantity">
                <span className="quantity-label">Remaining:</span>
                <span className="quantity-value">{remainingCount}</span>
              </div>
              <div className="item-quantity" style={{ marginTop: 8 }}>
                <span className="quantity-label">Filter:</span>
                <div className="item-quantity" style={{ gap: 8 }}>
                  <button
                    className="btn btn-submit"
                    onClick={() => setFilter("all")}
                    aria-pressed={filter === "all"}
                    type="button"
                  >
                    All
                  </button>
                  <button
                    className="btn btn-submit"
                    onClick={() => setFilter("active")}
                    aria-pressed={filter === "active"}
                    type="button"
                  >
                    Active
                  </button>
                  <button
                    className="btn btn-submit"
                    onClick={() => setFilter("completed")}
                    aria-pressed={filter === "completed"}
                    type="button"
                  >
                    Completed
                  </button>
                </div>
              </div>
              <div className="item-quantity" style={{ marginTop: 8, gap: 8 }}>
                <button className="btn btn-submit" type="button" onClick={handleToggleAll}>
                  Toggle All
                </button>
                <button className="btn btn-submit" type="button" onClick={handleClearCompleted}>
                  Clear Completed
                </button>
              </div>
            </div>

            {visibleTodos.length === 0 ? (
              <p className="no-items">No tasks to show.</p>
            ) : (
              visibleTodos.map((todo) => (
                <div key={todo.id} className="item-card">
                  <div className="item-header" style={{ alignItems: "center" }}>
                    <input
                      type="checkbox"
                      checked={todo.completed}
                      onChange={() => handleToggleTodo(todo.id)}
                      aria-label={todo.text}
                      style={{ marginRight: 12 }}
                    />

                    {editingId === todo.id ? (
                      <form onSubmit={handleSaveEdit} style={{ display: "flex", gap: 8, flex: 1 }}>
                        <input
                          type="text"
                          value={editingText}
                          onChange={(e) => setEditingText(e.target.value)}
                          className="form-input"
                          autoFocus
                        />
                        <button className="btn btn-submit" type="submit">Save</button>
                        <button className="btn btn-submit" type="button" onClick={handleCancelEdit}>Cancel</button>
                      </form>
                    ) : (
                      <>
                        <h3 className="item-name" style={{ textDecoration: todo.completed ? "line-through" : "none", flex: 1 }}>
                          {todo.text}
                        </h3>
                        <div style={{ display: "flex", gap: 8 }}>
                          <button className="btn btn-submit" type="button" onClick={() => handleStartEdit(todo)}>Edit</button>
                          <button className="btn btn-submit" type="button" onClick={() => handleDeleteTodo(todo.id)}>Delete</button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
