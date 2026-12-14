const bcrypt = require('bcryptjs');
const { User, RefreshToken } = require('../models');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../services/tokenService');

const getAllUsers = async (req, res) => {
    try {
        const users = await User.findAll({ attributes: ['id', 'name', 'email', 'role'] });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ where: { email } });
        if (!user) return res.status(404).json({ message: 'Email not registered' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: 'Incorrect password' });

        const accessToken = generateAccessToken(user.id, user.role);
        const refreshToken = generateRefreshToken(user.id, user.role);

        await RefreshToken.destroy({ where: { user_id: user.id } });
        await RefreshToken.create({
            user_id: user.id,
            token: refreshToken,
            expires_at: Date.now() + 60 * 60 * 1000
        });

        const { password: _, ...safeUser } = user.toJSON();
        res.json({ ...safeUser, accessToken, refreshToken });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

const registerUser = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        const existing = await User.findOne({ where: { email } });
        if (existing) return res.status(409).json({ message: 'Email already registered' });

        const hashedPassword = await bcrypt.hash(password, 10);
        const finalRole = role || 'user';

        const user = await User.create({ name, email, password: hashedPassword, role: finalRole });

        const accessToken = generateAccessToken(user.id, user.role);
        const refreshToken = generateRefreshToken(user.id, user.role);

        await RefreshToken.create({
            user_id: user.id,
            token: refreshToken,
            expires_at: Date.now() + 60 * 60 * 1000
        });

        res.status(201).json({ id: user.id, name, email, role: user.role, accessToken, refreshToken });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

const refreshSession = async (req, res) => {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) return res.status(401).json({ message: 'Refresh token required' });

        const decoded = verifyRefreshToken(refreshToken);
        if (!decoded) return res.status(401).json({ message: 'Invalid or expired refresh token' });

        const storedToken = await RefreshToken.findOne({ where: { token: refreshToken } });
        
        if (!storedToken) {
            const recentToken = await RefreshToken.findOne({ 
                where: { user_id: decoded.id },
                order: [['id', 'DESC']]
            });
            
            if (recentToken && (Date.now() - Number(recentToken.expires_at) < 15000)) {
                const newAccessToken = generateAccessToken(decoded.id, decoded.role);
                const newRefreshToken = generateRefreshToken(decoded.id, decoded.role);
                
                await RefreshToken.destroy({ where: { user_id: decoded.id } });
                await RefreshToken.create({
                    user_id: decoded.id,
                    token: newRefreshToken,
                    expires_at: Date.now() + 60 * 60 * 1000
                });
                
                return res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
            }
            
            return res.status(401).json({ message: 'Token revoked or invalid' });
        }

        if (Number(storedToken.expires_at) < Date.now()) {
            await storedToken.destroy();
            return res.status(401).json({ message: 'Refresh token expired' });
        }

        const newAccessToken = generateAccessToken(decoded.id, decoded.role);
        const newRefreshToken = generateRefreshToken(decoded.id, decoded.role);

        await storedToken.destroy();
        await RefreshToken.create({
            user_id: decoded.id,
            token: newRefreshToken,
            expires_at: Date.now() + 60 * 60 * 1000
        });

        res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

const logoutUser = async (req, res) => {
    try {
        const { refreshToken } = req.body;
        if (refreshToken) {
            await RefreshToken.destroy({ where: { token: refreshToken } });
        }
        res.json({ message: 'Logged out successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getAllUsers, loginUser, registerUser, refreshSession, logoutUser };