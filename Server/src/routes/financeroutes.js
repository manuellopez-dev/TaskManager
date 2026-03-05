const router = require('express').Router();
const { body, query } = require('express-validator');

const financeController = require('../controllers/financecontroller');
const validate          = require('../middlewares/validate.middleware');
const authMiddleware    = require('../middlewares/auth.middleware');

router.use(authMiddleware);

// ── Reglas de validación ──────────────────────────────────────────────────────

const transactionRules = [
  body('type')
    .notEmpty().withMessage('El tipo es obligatorio.')
    .isIn(['income', 'expense']).withMessage('El tipo debe ser income o expense.'),

  body('amount')
    .notEmpty().withMessage('El monto es obligatorio.')
    .isFloat({ min: 0.01 }).withMessage('El monto debe ser mayor a 0.'),

  body('category')
    .trim()
    .notEmpty().withMessage('La categoría es obligatoria.')
    .isLength({ max: 100 }).withMessage('La categoría no puede superar 100 caracteres.'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 255 }).withMessage('La descripción no puede superar 255 caracteres.'),

  body('date')
    .notEmpty().withMessage('La fecha es obligatoria.')
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('La fecha debe tener formato YYYY-MM-DD.'),
];

const filterRules = [
  query('type').optional().isIn(['income', 'expense']),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
];

// ── Rutas ────────────────────────────────────────────────────────────────────

router.get('/categories',    financeController.getCategories);
router.get('/summary',       financeController.getSummary);
router.get('/transactions',  filterRules, validate, financeController.getTransactions);
router.post('/transactions', transactionRules, validate, financeController.createTransaction);
router.put('/transactions/:id',    transactionRules, validate, financeController.updateTransaction);
router.delete('/transactions/:id', financeController.deleteTransaction);

module.exports = router;