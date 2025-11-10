const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: false
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  tiffinNumber: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'Number of people in family / Number of tiffins'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    comment: 'Whether user is currently subscribed to tiffin service'
  }
}, {
  tableName: 'users',
  timestamps: true
});

module.exports = User;