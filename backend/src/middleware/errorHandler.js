/**
 * Middleware centralizado de tratamento de erros.
 * Garante que detalhes internos (stack traces, mensagens do banco)
 * nunca sejam expostos ao cliente.
 */
const errorHandler = (err, req, res, next) => {
  // Log completo no servidor (com stack para depuração)
  console.error(`[${new Date().toISOString()}] ERROR ${req.method} ${req.path}:`, err.stack || err);

  // Se os headers já foram enviados, delega ao Express
  if (res.headersSent) return next(err);

  // Erros operacionais conhecidos (ex: validação customizada)
  if (err.isOperational) {
    return res.status(err.statusCode || 400).json({ error: err.message });
  }

  // Erros de CORS são do cliente (400), não do servidor
  if (err.message && err.message.startsWith("Origem não permitida")) {
    return res.status(403).json({ error: "Acesso negado por política de CORS." });
  }

  // Todos os outros erros: mensagem genérica (não vaza detalhes internos)
  res.status(500).json({ error: "Erro interno do servidor." });
};

module.exports = errorHandler;
