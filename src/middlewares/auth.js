import jwt from 'jsonwebtoken';
import User from '../models/user.js';
import { errorResponse } from '../utils/response.js';
import { USER_STATUS } from '../utils/constants.js';

export const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return errorResponse(res, 401, 'Unauthorised');
  }
  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    const user = await User.findOne({
      _id: payload.userId,
      tenantId: payload.tenantId   // US-023 — tenant isolation
    });
    if (!user || user.status !== USER_STATUS.ACTIVE) {
      return errorResponse(res, 401, 'Unauthorised');
    }
    req.user = user;
    next();
  } catch {
    return errorResponse(res, 401, 'Unauthorised');
  }
};