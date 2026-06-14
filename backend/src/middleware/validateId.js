/**
 * Valida que o parâmetro :id é um inteiro positivo válido.
 * Impede ataques com valores como "' OR 1=1" ou NaN.
 */
const validateId = (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "O parâmetro 'id' deve ser um número inteiro positivo." });
  }
  req.params.id = id; // Normaliza para número
  next();
};

module.exports = validateId;
