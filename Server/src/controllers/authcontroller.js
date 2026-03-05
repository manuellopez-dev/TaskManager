const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const crypto  = require('crypto');
require('dotenv').config();

const User               = require('../models/user');
const VerificationToken  = require('../models/verificationToken');
const PasswordResetToken = require('../models/passwordResetToken');
const emailService       = require('../service/emailservice');

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/auth/register
// Crea el usuario (sin verificar), genera token y manda correo de verificación
// ─────────────────────────────────────────────────────────────────────────────
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Verificar si el email ya existe
    const exists = await User.findOne({ where: { email } });
    if (exists) {
      return res.status(409).json({ message: 'Este correo ya está registrado.' });
    }

    // Hash de la contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Crear usuario con is_verified = false
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    // Generar token de verificación
    const token     = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(
      Date.now() + (process.env.VERIFICATION_TOKEN_EXPIRES_MIN || 1440) * 60 * 1000
    );

    await VerificationToken.create({
      user_id:    user.id,
      token,
      expires_at: expiresAt,
    });

    // Enviar correo (si falla el correo, el usuario ya fue creado — puedes
    // agregar lógica de reenvío más adelante)
    await emailService.sendVerificationEmail(email, name, token);

    return res.status(201).json({
      message: 'Registro exitoso. Revisa tu correo para verificar tu cuenta.',
    });
  } catch (error) {
    console.error('Error en register:', error);
    return res.status(500).json({ message: 'Error interno del servidor.' });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/auth/verify-account?token=xxxx
// Activa la cuenta del usuario si el token es válido y no ha expirado
// ─────────────────────────────────────────────────────────────────────────────
exports.verifyAccount = async (req, res) => {
  try {
    const { token } = req.query;

    if (!token) {
      return res.status(400).json({ message: 'Token no proporcionado.' });
    }

    const record = await VerificationToken.findOne({ where: { token } });

    if (!record) {
      return res.status(400).json({ message: 'Token inválido.' });
    }

    if (new Date() > record.expires_at) {
      // Token expirado — eliminarlo para mantener la BD limpia
      await record.destroy();
      return res.status(400).json({
        message: 'El enlace de verificación ha expirado. Solicita uno nuevo.',
      });
    }

    // Verificar al usuario
    await User.update({ is_verified: true }, { where: { id: record.user_id } });

    // Eliminar el token ya usado
    await record.destroy();

    return res.json({ message: 'Cuenta verificada correctamente. Ya puedes iniciar sesión.' });
  } catch (error) {
    console.error('Error en verifyAccount:', error);
    return res.status(500).json({ message: 'Error interno del servidor.' });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/auth/resend-verification
// Reenvía el correo de verificación si el usuario no lo recibió
// ─────────────────────────────────────────────────────────────────────────────
exports.resendVerification = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ where: { email } });

    // Respuesta genérica para no revelar si el email existe
    if (!user || user.is_verified) {
      return res.json({
        message: 'Si tu correo existe y no está verificado, recibirás un nuevo enlace.',
      });
    }

    // Eliminar tokens anteriores de este usuario
    await VerificationToken.destroy({ where: { user_id: user.id } });

    // Generar token nuevo
    const token     = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(
      Date.now() + (process.env.VERIFICATION_TOKEN_EXPIRES_MIN || 1440) * 60 * 1000
    );

    await VerificationToken.create({
      user_id:    user.id,
      token,
      expires_at: expiresAt,
    });

    await emailService.sendVerificationEmail(email, user.name, token);

    return res.json({
      message: 'Si tu correo existe y no está verificado, recibirás un nuevo enlace.',
    });
  } catch (error) {
    console.error('Error en resendVerification:', error);
    return res.status(500).json({ message: 'Error interno del servidor.' });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/auth/login
// ─────────────────────────────────────────────────────────────────────────────
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: 'Credenciales incorrectas.' });
    }

    // Bloquear login si la cuenta no está verificada
    if (!user.is_verified) {
      return res.status(403).json({
        message: 'Debes verificar tu cuenta antes de iniciar sesión. Revisa tu correo.',
        code: 'ACCOUNT_NOT_VERIFIED',
      });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ message: 'Credenciales incorrectas.' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES || '1d' }
    );

    return res.json({
      token,
      user: {
        id:    user.id,
        name:  user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error('Error en login:', error);
    return res.status(500).json({ message: 'Error interno del servidor.' });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/auth/forgot-password
// ─────────────────────────────────────────────────────────────────────────────
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ where: { email } });

    // Respuesta genérica siempre (no revelar si el email existe)
    const genericResponse = {
      message: 'Si ese correo está registrado, recibirás un enlace para restablecer tu contraseña.',
    };

    if (!user) return res.json(genericResponse);

    // Eliminar tokens anteriores del mismo usuario (solo un reset activo a la vez)
    await PasswordResetToken.destroy({ where: { user_id: user.id } });

    // Generar token
    const token     = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(
      Date.now() + (process.env.RESET_TOKEN_EXPIRES_MIN || 30) * 60 * 1000
    );

    await PasswordResetToken.create({
      user_id:    user.id,
      token,
      expires_at: expiresAt,
    });

    await emailService.sendPasswordResetEmail(email, user.name, token);

    return res.json(genericResponse);
  } catch (error) {
    console.error('Error en forgotPassword:', error);
    return res.status(500).json({ message: 'Error interno del servidor.' });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/auth/reset-password
// ─────────────────────────────────────────────────────────────────────────────
exports.resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    const record = await PasswordResetToken.findOne({ where: { token } });

    if (!record) {
      return res.status(400).json({ message: 'Token inválido.' });
    }

    if (new Date() > record.expires_at) {
      await record.destroy();
      return res.status(400).json({
        message: 'El enlace ha expirado. Solicita uno nuevo desde "¿Olvidaste tu contraseña?".',
      });
    }

    // Actualizar contraseña
    const hashedPassword = await bcrypt.hash(password, 10);
    await User.update({ password: hashedPassword }, { where: { id: record.user_id } });

    // Eliminar el token usado
    await record.destroy();

    return res.json({ message: 'Contraseña actualizada correctamente. Ya puedes iniciar sesión.' });
  } catch (error) {
    console.error('Error en resetPassword:', error);
    return res.status(500).json({ message: 'Error interno del servidor.' });
  }
};
