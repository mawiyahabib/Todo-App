const form = document.getElementById("todoForm");
const input = document.getElementById("todoInput");
const list = document.getElementById("todoList");
const itemsLeftEl = document.getElementById("itemsLeft");
const clearCompletedBtn = document.getElementById("clearCompleted");
const filterButtons = document.querySelectorAll(".filter");

const STORAGE_KEY = "simple_todos_v1";

let todos = loadTodos();
let currentFilter = "all";

// ---------- helpers ----------
function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function uid() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

function sanitize(text) {
  // simple safe text (no HTML injection)
  return text.replace(/\s+/g, " ").trim();
}

function filteredTodos() {
  if (currentFilter === "active") return todos.filter(t => !t.done);
  if (currentFilter === "done") return todos.filter(t => t.done);
  return todos;
}

function updateItemsLeft() {
  const left = todos.filter(t => !t.done).length;
  itemsLeftEl.textContent = `${left} item${left === 1 ? "" : "s"} left`;
}

// ---------- render ----------
function render() {
  list.innerHTML = "";

  const data = filteredTodos();

  if (data.length === 0) {
    const empty = document.createElement("li");
    empty.className = "todo-item";
    empty.innerHTML = `<span class="text" style="grid-column: 1 / -1; color:#777;">No tasks here 🎉</span>`;
    list.appendChild(empty);
    updateItemsLeft();
    return;
  }

  data.forEach(todo => {
    const li = document.createElement("li");
    li.className = `todo-item ${todo.done ? "done" : ""}`;
    li.dataset.id = todo.id;

    li.innerHTML = `
      <div class="check" role="button" aria-label="Toggle done" tabindex="0">
        ${todo.done ? "✓" : ""}
      </div>
      <div class="text">${escapeHtml(todo.text)}</div>
      <div class="actions">
        <button class="icon-btn" data-action="delete" title="Delete">🗑</button>
      </div>
    `;

    list.appendChild(li);
  });

  updateItemsLeft();
}

function escapeHtml(str) {
  // render safe text in HTML
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// ---------- actions ----------
function addTodo(text) {
  const clean = sanitize(text);
  if (!clean) return;

  todos.unshift({
    id: uid(),
    text: clean,
    done: false
  });

  saveTodos();
  render();
}

function toggleTodo(id) {
  const t = todos.find(x => x.id === id);
  if (!t) return;
  t.done = !t.done;
  saveTodos();
  render();
}

function deleteTodo(id) {
  todos = todos.filter(t => t.id !== id);
  saveTodos();
  render();
}

function clearCompleted() {
  todos = todos.filter(t => !t.done);
  saveTodos();
  render();
}

function setFilter(filter) {
  currentFilter = filter;
  filterButtons.forEach(btn => {
    btn.classList.toggle("active", btn.dataset.filter === filter);
  });
  render();
}

// ---------- events ----------
form.addEventListener("submit", (e) => {
  e.preventDefault();
  addTodo(input.value);
  input.value = "";
  input.focus();
});

list.addEventListener("click", (e) => {
  const item = e.target.closest(".todo-item");
  if (!item) return;

  const id = item.dataset.id;
  if (!id) return;

  if (e.target.closest(".check")) toggleTodo(id);
  if (e.target.dataset.action === "delete") deleteTodo(id);
});

list.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" && e.key !== " ") return;
  const item = e.target.closest(".todo-item");
  if (!item) return;
  const id = item.dataset.id;
  if (!id) return;

  if (e.target.classList.contains("check")) {
    e.preventDefault();
    toggleTodo(id);
  }
});

clearCompletedBtn.addEventListener("click", clearCompleted);

filterButtons.forEach(btn => {
  btn.addEventListener("click", () => setFilter(btn.dataset.filter));
});

// first paint
render();
setFilter("all");