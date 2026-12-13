const pool = require('../config/db');

const saveRefreshToken = async (userId, token, expiresAt) => {
    await pool.execute('DELETE FROM refresh_tokens WHERE user_id = ?', [userId]);
    await pool.execute(
        'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, ?)',
        [userId, token, expiresAt]
    );
};

const findRefreshToken = async (token) => {
    const [rows] = await pool.execute('SELECT * FROM refresh_tokens WHERE token = ?', [token]);
    return rows[0];
};

const deleteRefreshToken = async (token) => {
    await pool.execute('DELETE FROM refresh_tokens WHERE token = ?', [token]);
};

module.exports = { saveRefreshToken, findRefreshToken, deleteRefreshToken };