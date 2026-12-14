const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const User = sequelize.define('User', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
    role: { type: DataTypes.ENUM('admin', 'user'), defaultValue: 'user' },
    cnic: { type: DataTypes.STRING },
    dob: { type: DataTypes.DATEONLY },
    phoneNumber: { type: DataTypes.STRING },
    gender: { type: DataTypes.STRING },
    maritalStatus: { type: DataTypes.STRING },
    about: { type: DataTypes.TEXT },
    profilePhoto: { type: DataTypes.STRING }
}, { tableName: 'users', timestamps: false });

module.exports = User;