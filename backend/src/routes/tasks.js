const { Router } = require("express");
const pool = require("../db/pool");
const validateId = require("../middleware/validateId");

const router = Router();

// GET /tasks — Listar todas as tarefas
router.get("/", async (req, res, next) => {
  try {
    const result = await pool.query(
      "SELECT * FROM tasks ORDER BY created_at DESC"
    );
    res.json(result.rows);
  } catch (err) {
    next(err); // Delega ao errorHandler centralizado
  }
});

// GET /tasks/:id — Buscar uma tarefa
router.get("/:id", validateId, async (req, res, next) => {
  try {
    const result = await pool.query(
      "SELECT * FROM tasks WHERE id = $1",
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Tarefa não encontrada." });
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// POST /tasks — Criar uma tarefa
router.post("/", async (req, res, next) => {
  const { title, description } = req.body;

  // Validação explícita e sanitização básica
  if (!title || typeof title !== "string" || title.trim().length === 0) {
    return res.status(400).json({ error: "O campo 'title' é obrigatório e deve ser uma string." });
  }
  if (title.trim().length > 255) {
    return res.status(400).json({ error: "O campo 'title' deve ter no máximo 255 caracteres." });
  }

  try {
    const result = await pool.query(
      "INSERT INTO tasks (title, description) VALUES ($1, $2) RETURNING *",
      [title.trim(), description?.trim() || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// PUT /tasks/:id — Atualizar uma tarefa
router.put("/:id", validateId, async (req, res, next) => {
  const { title, description, completed } = req.body;

  // Pelo menos um campo deve ser enviado
  if (title === undefined && description === undefined && completed === undefined) {
    return res.status(400).json({ error: "Envie ao menos um campo para atualizar: title, description ou completed." });
  }

  if (title !== undefined) {
    if (typeof title !== "string" || title.trim().length === 0) {
      return res.status(400).json({ error: "O campo 'title' deve ser uma string não vazia." });
    }
    if (title.trim().length > 255) {
      return res.status(400).json({ error: "O campo 'title' deve ter no máximo 255 caracteres." });
    }
  }

  if (completed !== undefined && typeof completed !== "boolean") {
    return res.status(400).json({ error: "O campo 'completed' deve ser um booleano." });
  }

  try {
    const result = await pool.query(
      `UPDATE tasks
       SET title       = COALESCE($1, title),
           description = COALESCE($2, description),
           completed   = COALESCE($3, completed)
       WHERE id = $4
       RETURNING *`,
      [title?.trim() ?? null, description?.trim() ?? null, completed ?? null, req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Tarefa não encontrada." });
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// DELETE /tasks/:id — Deletar uma tarefa
router.delete("/:id", validateId, async (req, res, next) => {
  try {
    const result = await pool.query(
      "DELETE FROM tasks WHERE id = $1 RETURNING id",
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Tarefa não encontrada." });
    }
    res.status(200).json({ message: "Tarefa deletada com sucesso." });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
