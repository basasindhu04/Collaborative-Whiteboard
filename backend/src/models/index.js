const sequelize = require('../config/database');
const User = require('./User');
const Board = require('./Board');

// Define associations
Board.belongsTo(User, { foreignKey: 'ownerId', as: 'owner' });
User.hasMany(Board, { foreignKey: 'ownerId', as: 'boards' });

module.exports = {
  sequelize,
  User,
  Board
};
