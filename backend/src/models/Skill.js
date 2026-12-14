const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const Skill = sequelize.define('Skill', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    skillName: DataTypes.STRING,
    years: DataTypes.STRING,
    proficiency: DataTypes.STRING
}, { tableName: 'skills', timestamps: false });

module.exports = Skill;