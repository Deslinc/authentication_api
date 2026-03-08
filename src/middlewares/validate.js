import { errorResponse } from '../utils/response.js';

export const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true  // US-024 — strip unknown fields
  });
  if (error) {
    const errors = error.details.map(d => ({ field: d.context.key, message: d.message }));
    return errorResponse(res, 400, 'Validation failed', errors);
  }
  req.body = value;
  next();
};