const { DataTypes } = require('sequelize');
const sequelize     = require('../config/database');

const Task = sequelize.define('Task', {
  id: {
    type:          DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey:    true,
  },
  title: {
    type:      DataTypes.STRING(150),
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
  },
  status: {
    type:         DataTypes.ENUM('pending', 'completed'),
    defaultValue: 'pending',
  },
  priority: {
    type:         DataTypes.ENUM('low', 'medium', 'high'),
    defaultValue: 'medium',
  },
  category: {
    type: DataTypes.STRING(100),
  },
  due_date: {
    type: DataTypes.DATEONLY,
  },
  reminder_sent: {
    type:         DataTypes.BOOLEAN,
    defaultValue: false,
  },
  deleted_at: {
    type:         DataTypes.DATE,
    defaultValue: null,
  },
  user_id: {
    type:      DataTypes.INTEGER,
    allowNull: false,
  },
}, {
  tableName:  'tasks',
  timestamps: true,
  createdAt:  'created_at',
  updatedAt:  'updated_at',
  // Soft delete — Sequelize filtra automáticamente los registros con deleted_at != null
  paranoid:   true,
  deletedAt:  'deleted_at',
});

module.exports = Task;