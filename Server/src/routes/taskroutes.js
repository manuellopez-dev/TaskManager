const router = require('express').Router();
const { body, query } = require('express-validator');

const taskController = require('../controllers/taskcontroller');
const validate       = require('../middlewares/validate.middleware');
const authMiddleware = require('../middlewares/auth.middleware');

router.use(authMiddleware);

// ── Reglas de validación ──────────────────────────────────────────────────────

const createTaskRules = [
  body('title')
    .trim()
    .notEmpty().withMessage('El título de la tarea es obligatorio.')
    .isLength({ max: 150 }).withMessage('El título no puede superar 150 caracteres.'),

  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high']).withMessage('La prioridad debe ser low, medium o high.'),

  body('category')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('La categoría no puede superar 100 caracteres.'),

  body('due_date')
    .optional()
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('La fecha debe tener formato YYYY-MM-DD.'),

  body('status')
    .optional()
    .isIn(['pending', 'completed']).withMessage('El estado debe ser "pending" o "completed".'),
];

const paginationRules = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('La página debe ser un número entero mayor a 0.'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('El límite debe ser entre 1 y 100.'),

  query('priority')
    .optional()
    .isIn(['low', 'medium', 'high']).withMessage('Prioridad inválida.'),
];

// ── Rutas ────────────────────────────────────────────────────────────────────

router.get('/',          paginationRules, validate, taskController.getTasks);
router.get('/metrics',   taskController.getMetrics);
router.post('/',         createTaskRules, validate, taskController.createTask);
router.put('/:id',       taskController.updateTask);
router.delete('/:id',    taskController.deleteTask);

module.exports = router;