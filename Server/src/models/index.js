// ─────────────────────────────────────────────────────────────────────────────
// Asociaciones entre modelos
//
// Se define aquí (y no dentro de cada modelo) para evitar dependencias
// circulares: task.model require user.model y user.model require task.model
// se romperían mutuamente.
//
// Este archivo se importa UNA SOLA VEZ en server.js antes de arrancar.
// ─────────────────────────────────────────────────────────────────────────────

const User               = require('./user');
const Task               = require('./task');
const VerificationToken  = require('./verificationToken');
const PasswordResetToken = require('./passwordResetToken');
const Note               = require('./note');
const Transaction        = require('./transaction');

// ── User <-> Task ─────────────────────────────────────────────────────────────
// Un usuario tiene muchas tareas
User.hasMany(Task, {
  foreignKey: 'user_id',
  as:         'tasks',
  onDelete:   'CASCADE',
});

// ── User <-> Note ─────────────────────────────────────────────────────────────
User.hasMany(Note, { foreignKey: 'user_id', as: 'notes', onDelete: 'CASCADE' });
Note.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// ── User <-> Transaction ─────────────────────────────────────────────────────
User.hasMany(Transaction, { foreignKey: 'user_id', as: 'transactions', onDelete: 'CASCADE' });
Transaction.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Cada tarea pertenece a un usuario
// Con esto puedes hacer Task.findAll({ include: 'user' }) o task.getUser()
Task.belongsTo(User, {
  foreignKey: 'user_id',
  as:         'user',
});

// ── User <-> VerificationToken ────────────────────────────────────────────────
User.hasMany(VerificationToken, {
  foreignKey: 'user_id',
  as:         'verificationTokens',
  onDelete:   'CASCADE',
});

VerificationToken.belongsTo(User, {
  foreignKey: 'user_id',
  as:         'user',
});

// ── User <-> PasswordResetToken ───────────────────────────────────────────────
User.hasMany(PasswordResetToken, {
  foreignKey: 'user_id',
  as:         'passwordResetTokens',
  onDelete:   'CASCADE',
});

PasswordResetToken.belongsTo(User, {
  foreignKey: 'user_id',
  as:         'user',
});

module.exports = { User, Task, VerificationToken, PasswordResetToken };
