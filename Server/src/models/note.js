const { DataTypes } = require('sequelize');
const sequelize     = require('../config/database');

const Note = sequelize.define('Note', {
  id: {
    type:          DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey:    true,
  },
  title: {
    type:      DataTypes.STRING(200),
    allowNull: false,
  },
  content: {
    type: DataTypes.TEXT,
  },
  // Tags guardadas como string separado por comas: "angular,node,mysql"
  tags: {
    type: DataTypes.STRING(500),
  },
  user_id: {
    type:      DataTypes.INTEGER,
    allowNull: false,
  },
}, {
  tableName:  'notes',
  timestamps: true,
  createdAt:  'created_at',
  updatedAt:  'updated_at',
  paranoid:   true,
  deletedAt:  'deleted_at',
});

module.exports = Note;