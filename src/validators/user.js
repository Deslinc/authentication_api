import Joi from 'joi';
import { ROLES } from '../utils/constants.js';

export const inviteUserSchema = Joi.object({
  firstName: Joi.string().trim().required(),
  lastName:  Joi.string().trim().required(),
  email:     Joi.string().email().lowercase().trim().required(),
  role:      Joi.string().valid(...Object.values(ROLES)).required()
});

export const updateRoleSchema = Joi.object({
  role: Joi.string().valid(...Object.values(ROLES)).required()
});