const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Board = sequelize.define('Board', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: 'Untitled Board'
  },
  objects: {
    type: DataTypes.JSONB,
    allowNull: true,
    defaultValue: []
  },
  ownerId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  }
}, {
  tableName: 'boards',
  timestamps: true,
  underscored: true
});

module.exports = Board;
