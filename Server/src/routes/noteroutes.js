const router = require ('express').Router();
const { body, query } = require('express-validator');

const noteController = require('../controllers/notecontroller');
const validate       = require('../middlewares/validate.middleware');
const authMiddleware = require('../middlewares/auth.middleware');

router.use(authMiddleware);

// ── Reglas de Validación ───────────────────────────────────────────────────────────────────────
const createNoteRules = [
  body('title')
    .trim()
    .notEmpty().withMessage('El título de la nota es obligatorio.')
    .isLength({ max: 200 }).withMessage('El título no puede superar 200 caracteres.'),

  body('content')
    .optional()
    .isLength({ max: 10000 }).withMessage('El contenido no puede superar 10,000 caracteres.'),

  body('tags')
    .optional()
    .isArray().withMessage('Las etiquetas deben ser un arreglo.'),

  body('tags.*')
    .optional()
    .trim()
    .isLength({ max: 50 }).withMessage('Cada etiqueta no puede superar 50 caracteres.'),
];

const paginationRules = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('La página debe ser mayor a 0.'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('El límite debe ser entre 1 y 100.'),
  query('orderBy')
    .optional()
    .isIn(['created_at', 'updated_at']).withMessage('orderBy debe ser created_at o updated_at.'),
];

// ── Rutas ────────────────────────────────────────────────────────────────────

router.get('/tags',  noteController.getTags);
router.get('/',      paginationRules, validate, noteController.getNotes);
router.get('/:id',   noteController.getNoteById);
router.post('/',     createNoteRules, validate, noteController.createNote);
router.put('/:id',   createNoteRules, validate, noteController.updateNote);
router.delete('/:id', noteController.deleteNote);

module.exports = router;