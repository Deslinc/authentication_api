import { transporter } from '../config/email.js';

const FROM = process.env.EMAIL_FROM;
const APP_URL = process.env.APP_URL;

// US-009
export const sendInviteEmail = async ({ to, inviterName, orgName, token }) => {
  const link = `${APP_URL}/set-password?token=${token}`;
  await transporter.sendMail({
    from: FROM, to,
    subject: `You've been invited to ${orgName} on WorkSmart HR`,
    html: `
      <p>Hi,</p>
      <p><strong>${inviterName}</strong> has invited you to join <strong>${orgName}</strong> on WorkSmart HR.</p>
      <p><a href="${link}">Set Your Password</a></p>
      <p>This link expires in 24 hours.</p>
      <p><small>If you did not expect this invitation, you can safely ignore this email.</small></p>
    `
  });
};

// US-014
export const sendPasswordResetEmail = async ({ to, name, token }) => {
  const link = `${APP_URL}/reset-password?token=${token}`;
  await transporter.sendMail({
    from: FROM, to,
    subject: 'Reset Your WorkSmart HR Password',
    html: `
      <p>Hi ${name},</p>
      <p>Click below to reset your password. This link is valid for 1 hour.</p>
      <p><a href="${link}">Reset Password</a></p>
      <p><small>If you did not request this, you can safely ignore this email.</small></p>
    `
  });
};

// US-001 welcome
export const sendWelcomeEmail = async ({ to, name, orgName }) => {
  await transporter.sendMail({
    from: FROM, to,
    subject: `Welcome to WorkSmart HR — ${orgName}`,
    html: `<p>Hi ${name}, your organisation account for <strong>${orgName}</strong> has been created. Welcome!</p>`
  });
};

// US-016
export const sendPasswordChangedEmail = async ({ to, name }) => {
  await transporter.sendMail({
    from: FROM, to,
    subject: 'Your WorkSmart HR password was changed',
    html: `
      <p>Hi ${name},</p>
      <p>Your password has been changed. If you did not make this change, please contact support immediately.</p>
    `
  });
};

// US-011 activation
export const sendAccountActivatedEmail = async ({ to, name }) => {
  await transporter.sendMail({
    from: FROM, to,
    subject: 'Welcome to WorkSmart HR — Account Activated',
    html: `<p>Hi ${name}, your WorkSmart HR account is now active. You can log in anytime.</p>`
  });
};