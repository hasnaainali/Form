const Joi = require('joi');

const formSubmitSchema = Joi.object({
    userId: Joi.number().integer().required().messages({
        'number.base': 'User ID must be a number',
        'any.required': 'User ID is required'
    }),
    profileData: Joi.string().required().messages({
        'string.empty': 'Profile data cannot be empty',
        'any.required': 'Profile data is required'
    }),
    education: Joi.string().required().messages({
        'string.empty': 'Education data cannot be empty',
        'any.required': 'Education data is required'
    }),
    experience: Joi.string().required().messages({
        'string.empty': 'Experience data cannot be empty',
        'any.required': 'Experience data is required'
    }),
    skills: Joi.string().required().messages({
        'string.empty': 'Skills data cannot be empty',
        'any.required': 'Skills data is required'
    }),
    recommendation: Joi.string().required().messages({
        'string.empty': 'Recommendation data cannot be empty',
        'any.required': 'Recommendation data is required'
    })
});

module.exports = { formSubmitSchema };