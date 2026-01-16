const API_BASE = "";
const taskListEl = document.getElementById("taskList");
const emptyStateEl = document.getElementById("emptyState");
const form = document.getElementById("taskForm");
const formMsg = document.getElementById("formMsg");
const refreshBtn = document.getElementById("refreshBtn");
const hideCompletedEl = document.getElementById("hideCompleted");

let cacheTasks = [];

function setMessage(text, isError = false) {
  formMsg.textContent = text || "";
  formMsg.style.color = isError ? "#ffb3bb" : "";
}

async function apiGetTasks() {
  const res = await fetch(`${API_BASE}/tasks`);
  if (!res.ok) throw new Error("No se pudieron cargar las tareas.");
  return res.json();
}

async function apiCreateTask(payload) {
  const res = await fetch(`${API_BASE}/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Error al crear tarea.");
  return data;
}

async function apiUpdateTask(id, payload) {
  const res = await fetch(`${API_BASE}/tasks/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Error al actualizar tarea.");
  return data;
}

async function apiDeleteTask(id) {
  const res = await fetch(`${API_BASE}/tasks/${id}`, { method: "DELETE" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Error al eliminar tarea.");
  return data;
}

function render(tasks) {
  taskListEl.innerHTML = "";

  const hideCompleted = hideCompletedEl.checked;
  const filtered = hideCompleted ? tasks.filter(t => !t.completed) : tasks;

  emptyStateEl.style.display = filtered.length === 0 ? "block" : "none";

  for (const t of filtered) {
    const li = document.createElement("li");
    li.className = "task";

    li.innerHTML = `
      <div class="taskTop">
        <div>
          <div class="taskTitle">
            <input type="checkbox" ${t.completed ? "checked" : ""} data-action="toggle" data-id="${t.id}" />
            <h3 class="${t.completed ? "done" : ""}">${escapeHtml(t.title)}</h3>
            ${t.completed ? `<span class="badge ok">Completada</span>` : `<span class="badge">Pendiente</span>`}
          </div>
          ${t.description ? `<p class="taskDesc">${escapeHtml(t.description)}</p>` : ""}
        </div>
        <div class="actions">
          <button class="btn danger" data-action="delete" data-id="${t.id}">Eliminar</button>
        </div>
      </div>
    `;

    taskListEl.appendChild(li);
  }
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function load() {
  setMessage("");
  try {
    cacheTasks = await apiGetTasks();
    render(cacheTasks);
  } catch (e) {
    setMessage(e.message, true);
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  setMessage("");

  const title = document.getElementById("title").value.trim();
  const description = document.getElementById("description").value.trim();

  try {
    await apiCreateTask({ title, description });
    form.reset();
    await load();
    setMessage("Tarea agregada");
    setTimeout(() => setMessage(""), 1500);
  } catch (e2) {
    setMessage(e2.message, true);
  }
});

refreshBtn.addEventListener("click", load);
hideCompletedEl.addEventListener("change", () => render(cacheTasks));

taskListEl.addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;

  const action = btn.dataset.action;
  const id = Number(btn.dataset.id);
  if (!Number.isFinite(id)) return;

  try {
    if (action === "delete") {
      await apiDeleteTask(id);
      await load();
    }
  } catch (err) {
    setMessage(err.message, true);
  }
});

taskListEl.addEventListener("change", async (e) => {
  const input = e.target.closest('input[type="checkbox"][data-action="toggle"]');
  if (!input) return;

  const id = Number(input.dataset.id);
  const completed = input.checked;

  try {
    await apiUpdateTask(id, { completed });
    await load();
  } catch (err) {
    setMessage(err.message, true);
  }
});

load();
