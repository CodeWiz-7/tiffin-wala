const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./user');

const DeliveryEntry = sequelize.define('DeliveryEntry', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  },
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  delivered: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    comment: 'Whether tiffin was delivered on this date'
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'delivery_entries',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['userId', 'date']
    }
  ]
});

// Set up association
DeliveryEntry.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(DeliveryEntry, { foreignKey: 'userId' });

module.exports = DeliveryEntry;