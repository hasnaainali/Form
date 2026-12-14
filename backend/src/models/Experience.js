const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const Experience = sequelize.define('Experience', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    company: DataTypes.STRING,
    role: DataTypes.STRING,
    startDate: DataTypes.DATEONLY,
    endDate: DataTypes.DATEONLY,
    description: DataTypes.TEXT
}, { tableName: 'experience', timestamps: false });

module.exports = Experience;