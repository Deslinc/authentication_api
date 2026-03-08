import mongoose from 'mongoose';
import { ROLES, USER_STATUS } from '../utils/constants.js';

const userSchema = new mongoose.Schema({
  tenantId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  firstName: { type: String, required: true, trim: true },
  lastName:  { type: String, required: true, trim: true },
  email:     { type: String, required: true, lowercase: true, trim: true },
  password:  { type: String },
  role:      { type: String, enum: Object.values(ROLES), required: true },
  status:    { type: String, enum: Object.values(USER_STATUS), default: USER_STATUS.PENDING },
  invitedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
}, { timestamps: true });

// Compound unique index — email is unique per tenant
userSchema.index({ tenantId: 1, email: 1 }, { unique: true });

export default mongoose.model('User', userSchema);