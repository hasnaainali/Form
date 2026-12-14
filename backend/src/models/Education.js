const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const Education = sequelize.define('Education', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    degreeLevel: DataTypes.STRING,
    institute: DataTypes.STRING,
    startDate: DataTypes.DATEONLY,
    endDate: DataTypes.DATEONLY,
    obtainedMarks: DataTypes.STRING,
    totalMarks: DataTypes.STRING,
    cgpa: DataTypes.STRING,
    degreeNameMatric: DataTypes.STRING,
    degreeNameInter: DataTypes.STRING,
    degreeNameHigher: DataTypes.STRING,
    customLevel: DataTypes.STRING,
    customDegree: DataTypes.STRING,
    customDegreeMatric: DataTypes.STRING,
    customDegreeInter: DataTypes.STRING
}, { tableName: 'education', timestamps: false });

module.exports = Education;