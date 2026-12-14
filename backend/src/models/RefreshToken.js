const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/sequelize');

const RefreshToken = sequelize.define('RefreshToken', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    token: { type: DataTypes.STRING(500), allowNull: false },
    expires_at: { type: DataTypes.BIGINT, allowNull: false }
}, { tableName: 'refresh_tokens', timestamps: false });

module.exports = RefreshToken;