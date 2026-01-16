const express = require("express");
const path = require("path");
const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));


let tasks = [];
let nextId = 1;

function validateTaskPayload(body) {
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";

  if (!title) return { ok: false, message: "El título es obligatorio." };
  return { ok: true, title, description };
}

app.get("/tasks", (req, res) => {
  res.json(tasks);
});

app.post("/tasks", (req, res) => {
  const v = validateTaskPayload(req.body);
  if (!v.ok) return res.status(400).json({ message: v.message });

  const newTask = {
    id: nextId++,
    title: v.title,
    description: v.description,
    completed: false
  };

  tasks.push(newTask);
  res.status(201).json(newTask);
});

app.put("/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) return res.status(400).json({ message: "ID inválido." });

  const task = tasks.find(t => t.id === id);
  if (!task) return res.status(404).json({ message: "Tarea no encontrada." });

  if (req.body.title !== undefined) {
    const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
    if (!title) return res.status(400).json({ message: "El título no puede quedar vacío." });
    task.title = title;
  }

  if (req.body.description !== undefined) {
    task.description = typeof req.body.description === "string" ? req.body.description.trim() : "";
  }

  if (req.body.completed !== undefined) {
    task.completed = Boolean(req.body.completed);
  }

  res.json(task);
});

app.delete("/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) return res.status(400).json({ message: "ID inválido." });

  const index = tasks.findIndex(t => t.id === id);
  if (index === -1) return res.status(404).json({ message: "Tarea no encontrada." });

  const deleted = tasks.splice(index, 1)[0];
  res.json(deleted);
});

app.get("/health", (req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
