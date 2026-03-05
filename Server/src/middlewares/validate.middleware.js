const { validationResult } = require('express-validator');

// Middleware que lee los resultados de express-validator y responde
// con los errores si los hay. Se usa DESPUÉS de los arrays de validación.
module.exports = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    // Devuelve solo el primer mensaje de error por campo para que sea más limpio
    const formatted = errors.array({ onlyFirstError: true }).map((e) => ({
      field:   e.path,
      message: e.msg,
    }));

    return res.status(422).json({
      message: 'Error de validación.',
      errors:  formatted,
    });
  }

  next();
};
