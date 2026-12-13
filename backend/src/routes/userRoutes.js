const express = require('express');
const router = express.Router();
const { getAllUsers, loginUser, registerUser, refreshSession } = require('../controllers/userController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { loginSchema, registerSchema } = require('../validations/authValidation');
const { authLimiter } = require('../middleware/rateLimiter');

router.post('/login', authLimiter, validate(loginSchema), loginUser);
router.post('/register', authLimiter, validate(registerSchema), registerUser);
router.post('/refresh', refreshSession);
router.get('/', protect, adminOnly, getAllUsers);

module.exports = router;