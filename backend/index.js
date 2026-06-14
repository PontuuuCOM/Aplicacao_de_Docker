require("dotenv").config();
const express = require("express");
const cors = require("cors");
const initDB = require("./src/db/init");
const tasksRouter = require("./src/routes/tasks");
const errorHandler = require("./src/middleware/errorHandler");

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// ─── CORS restrito por origem ────────────────────────────────
const allowedOrigins = (process.env.ALLOWED_ORIGINS || "http://localhost:8080").split(",");

app.use(
  cors({
    origin: (origin, callback) => {
      // Permite requisições sem origin (curl, Postman, health checks)
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        const err = new Error(`Origem não permitida pelo CORS: ${origin}`);
        callback(err);
      }
    },
  })
);

// Limite de tamanho do body para evitar ataques de payload gigante
app.use(express.json({ limit: "10kb" }));

// ─── ROTAS ──────────────────────────────────────────────────
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/tasks", tasksRouter);

// 404 para rotas não mapeadas
app.use((req, res) => {
  res.status(404).json({ error: "Rota não encontrada." });
});

// Tratamento centralizado de erros (deve ser o último middleware)
app.use(errorHandler);

// ─── GRACEFUL SHUTDOWN ──────────────────────────────────────
const shutdown = (signal) => {
  console.log(`\n${signal} recebido. Encerrando servidor…`);
  process.exit(0);
};
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT",  () => shutdown("SIGINT"));

// ─── START ──────────────────────────────────────────────────
const start = async () => {
  await initDB();
  app.listen(PORT, () => {
    console.log(`🚀 API rodando em http://localhost:${PORT}`);
  });
};

start();
