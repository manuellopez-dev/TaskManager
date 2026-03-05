const router   = require('express').Router();
const { body, query } = require('express-validator');

const authController = require('../controllers/authcontroller');
const validate       = require('../middlewares/validate.middleware');

// ── Reglas de validación ──────────────────────────────────────────────────────

const registerRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('El nombre es obligatorio.')
    .isLength({ max: 100 }).withMessage('El nombre no puede superar 100 caracteres.'),

  body('email')
    .trim()
    .notEmpty().withMessage('El correo es obligatorio.')
    .isEmail().withMessage('Ingresa un correo válido.')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('La contraseña es obligatoria.')
    .isLength({ min: 8 }).withMessage('La contraseña debe tener al menos 8 caracteres.'),
];

const loginRules = [
  body('email')
    .trim()
    .notEmpty().withMessage('El correo es obligatorio.')
    .isEmail().withMessage('Ingresa un correo válido.')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('La contraseña es obligatoria.'),
];

const forgotPasswordRules = [
  body('email')
    .trim()
    .notEmpty().withMessage('El correo es obligatorio.')
    .isEmail().withMessage('Ingresa un correo válido.')
    .normalizeEmail(),
];

const resetPasswordRules = [
  body('token')
    .notEmpty().withMessage('El token es obligatorio.'),

  body('password')
    .notEmpty().withMessage('La contraseña es obligatoria.')
    .isLength({ min: 8 }).withMessage('La contraseña debe tener al menos 8 caracteres.'),
];

// ── Rutas ────────────────────────────────────────────────────────────────────

// Registro + envío de correo de verificación
router.post('/register', registerRules, validate, authController.register);

// Verifica la cuenta por el token del correo
router.get('/verify-account', authController.verifyAccount);

// Reenvía el correo de verificación
router.post('/resend-verification',
  body('email').isEmail().withMessage('Correo inválido.').normalizeEmail(),
  validate,
  authController.resendVerification
);

// Login (bloquea si la cuenta no está verificada)
router.post('/login', loginRules, validate, authController.login);

// Solicitar reset de contraseña
router.post('/forgot-password', forgotPasswordRules, validate, authController.forgotPassword);

// Confirmar nuevo password con el token del correo
router.post('/reset-password', resetPasswordRules, validate, authController.resetPassword);

module.exports = router;
