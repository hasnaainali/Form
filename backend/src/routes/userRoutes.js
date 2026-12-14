const express = require('express');
const router = express.Router();
const { getAllUsers, loginUser, registerUser, refreshSession, logoutUser } = require('../controllers/userController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { authLimiter, apiLimiter } = require('../middleware/rateLimiter');
const validate = require('../middleware/validate');
const { registerSchema, loginSchema } = require('../validations/authValidation');

router.post('/register', authLimiter, validate(registerSchema), registerUser);
router.post('/login', authLimiter, validate(loginSchema), loginUser);
router.post('/refresh', apiLimiter, refreshSession);
router.post('/logout', apiLimiter, logoutUser);
router.get('/', apiLimiter, protect, adminOnly, getAllUsers);

module.exports = router;