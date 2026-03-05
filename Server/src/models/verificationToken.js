const { DataTypes } = require('sequelize');
const sequelize  = require('../config/database');

// Token temporal que se genera al registrar al usuario.
// Mientras no confirme su cuenta, is_verified = false y no puede hacer login.
const VerificationToken = sequelize.define('VerificationToken', {
  id: {
    type:          DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey:    true,
  },
  user_id: {
    type:      DataTypes.INTEGER,
    allowNull: false,
  },
  token: {
    type:      DataTypes.STRING(255),
    allowNull: false,
    unique:    true,
  },
  expires_at: {
    type:      DataTypes.DATE,
    allowNull: false,
  },
}, {
  tableName:  'verification_tokens',
  timestamps: true,
  createdAt:  'created_at',
  updatedAt:  false,
});

module.exports = VerificationToken;
