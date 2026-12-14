const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const Recommendation = sequelize.define('Recommendation', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    name: DataTypes.STRING,
    relation: DataTypes.STRING,
    contact: DataTypes.STRING,
    message: DataTypes.TEXT
}, { tableName: 'recommendations', timestamps: false });

module.exports = Recommendation;