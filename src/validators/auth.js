import Joi from 'joi';

const password = Joi.string()
  .min(8)
  .pattern(/[A-Z]/, 'uppercase')
  .pattern(/[0-9]/, 'number')
  .pattern(/[^A-Za-z0-9]/, 'special character')
  .required()
  .messages({
    'string.pattern.name': 'Password must contain at least one {#name}'
  });

export const registerSchema = Joi.object({
  organisationName: Joi.string().trim().required(),
  firstName: Joi.string().trim().required(),
  lastName: Joi.string().trim().required(),
  email: Joi.string().email().lowercase().trim().required(),
  password,
  agreeToTerms: Joi.boolean().valid(true).required().messages({
    'any.only': 'You must agree to the Terms of Service'
  })
});

export const loginSchema = Joi.object({
  email: Joi.string().email().lowercase().trim().required(),
  password: Joi.string().required()
});

export const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().lowercase().trim().required()
});

export const resetPasswordSchema = Joi.object({
  token: Joi.string().required(),
  password
});

export const setPasswordSchema = Joi.object({
  token: Joi.string().required(),
  password
});