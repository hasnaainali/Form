const bcrypt = require('bcryptjs');
const userModel = require('../models/userModel');
const tokenModel = require('../models/tokenModel');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../services/tokenService');

const getAllUsers = async (req, res) => {
    try {
        const users = await userModel.getAllUsers();
        res.json(users);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const rows = await userModel.findByEmail(email);
        if (rows.length === 0) return res.status(404).json({ message: 'Email not registered' });

        const user = rows[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: 'Incorrect password' });

        const { password: _, ...safeUser } = user;
        const accessToken = generateAccessToken(user.id, user.role);
        const refreshToken = generateRefreshToken(user.id, user.role);

        const expiresAt = Date.now() + 60 * 60 * 1000;
        await tokenModel.saveRefreshToken(user.id, refreshToken, expiresAt);

        res.json({ ...safeUser, accessToken, refreshToken });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const registerUser = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        const existing = await userModel.findByEmail(email);
        if (existing.length > 0) return res.status(409).json({ message: 'Email already registered' });

        const hashedPassword = await bcrypt.hash(password, 10);
        const finalRole = role || 'user';

        const result = await userModel.createUser(name, email, hashedPassword, finalRole);
        
        const accessToken = generateAccessToken(result.insertId, finalRole);
        const refreshToken = generateRefreshToken(result.insertId, finalRole);

        const expiresAt = Date.now() + 60 * 60 * 1000;
        await tokenModel.saveRefreshToken(result.insertId, refreshToken, expiresAt);

        res.status(201).json({ id: result.insertId, name, email, role: finalRole, accessToken, refreshToken });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const refreshSession = async (req, res) => {
    try {
        const { refreshToken } = req.body;

        const decoded = verifyRefreshToken(refreshToken);
        if (!decoded) return res.status(401).json({ message: 'Invalid or expired refresh token' });

        const newAccessToken = generateAccessToken(decoded.id, decoded.role);
        const newRefreshToken = generateRefreshToken(decoded.id, decoded.role);

        const expiresAt = Date.now() + 60 * 60 * 1000;
        await tokenModel.saveRefreshToken(decoded.id, newRefreshToken, expiresAt);

        res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getAllUsers, loginUser, registerUser, refreshSession };