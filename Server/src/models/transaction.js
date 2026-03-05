const { DataTypes } = require('sequelize');
const sequelize     = require('../config/database');

const Transaction = sequelize.define('Transaction', {
  id: {
    type:          DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey:    true,
  },
  type: {
    type:      DataTypes.ENUM('income', 'expense'),
    allowNull: false,
  },
  amount: {
    type:      DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  category: {
    type:      DataTypes.STRING(100),
    allowNull: false,
  },
  description: {
    type: DataTypes.STRING(255),
  },
  date: {
    type:      DataTypes.DATEONLY,
    allowNull: false,
  },
  user_id: {
    type:      DataTypes.INTEGER,
    allowNull: false,
  },
}, {
  tableName:  'transactions',
  timestamps: true,
  createdAt:  'created_at',
  updatedAt:  'updated_at',
  paranoid:   true,
  deletedAt:  'deleted_at',
});

module.exports = Transaction;