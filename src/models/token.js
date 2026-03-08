import mongoose from 'mongoose';
import { TOKEN_TYPES } from '../utils/constants.js';

const tokenSchema = new mongoose.Schema({
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  tokenHash: { type: String, required: true },
  type:      { type: String, enum: Object.values(TOKEN_TYPES), required: true },
  expiresAt: { type: Date, required: true },
  used:      { type: Boolean, default: false }
}, { timestamps: true });

tokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // auto-delete expired

export default mongoose.model('Token', tokenSchema);