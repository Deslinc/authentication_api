// US-028 — Consistent API Response Format
export const successResponse = (res, statusCode, message, data = null) =>
  res.status(statusCode).json({ success: true, statusCode, message, data });

export const errorResponse = (res, statusCode, message, data = null) =>
  res.status(statusCode).json({ success: false, statusCode, message, data });