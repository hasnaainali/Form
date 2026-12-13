const express = require('express');
const router = express.Router();
const { submitForm, getMyForm, getAllForms, deleteForm } = require('../controllers/formController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { formSubmitSchema } = require('../validations/formValidation');
const { apiLimiter } = require('../middleware/rateLimiter');

router.post('/submit', protect, apiLimiter, validate(formSubmitSchema), submitForm);
router.get('/my/:userId', protect, getMyForm);
router.get('/all', protect, adminOnly, apiLimiter, getAllForms);
router.delete('/delete/:userId', protect, adminOnly, apiLimiter, deleteForm);

module.exports = router;