import { z } from 'zod';

// Keep the address formats accepted by existing PocketJob accounts.
const emailError = 'A valid email address is required';
export const email = z.string({ error: emailError })
  .trim()
  .toLowerCase()
  .max(191, emailError)
  .regex(/^[^\s@<>,;:"()[\]\\]+@[a-z\d-]+(?:\.[a-z\d-]+)+$/i, emailError);

const nameError = 'Name must contain 1 to 191 characters';
export const name = z.string({ error: nameError }).trim().min(1, nameError).max(191, nameError);
const roleError = 'Role must be FINDER or RECRUITER';
const role = z.string({ error: roleError }).trim().toUpperCase()
  .pipe(z.enum(['FINDER', 'RECRUITER'], { error: roleError }));

function passwordField(field, minimum) {
  const error = minimum === 1
    ? 'A valid ' + field + ' is required'
    : field + ' must contain at least ' + minimum + ' characters and at most 1024 bytes';

  return z.string({ error }).min(minimum, error)
    .refine(value => Buffer.byteLength(value, 'utf8') <= 1024, error);
}

const newPassword = passwordField('newPassword', 8);
const tokenError = 'Invalid or expired password reset token';
const resetToken = z.string({ error: tokenError }).regex(/^[a-zA-Z0-9_-]{43}$/, tokenError);
const verificationCodeError = 'Enter the six-digit verification code';
const verificationCode = z.string({ error: verificationCodeError }).regex(/^\d{6}$/, verificationCodeError);

export const registrationBody = z.object({ name, role, email, password: passwordField('password', 8) });
export const loginBody = z.object({ email, password: passwordField('password', 1) });
export const forgotPasswordBody = z.object({ email });
export const resetPasswordBody = z.object({ newPassword, token: resetToken });
export const changePasswordBody = z.object({ currentPassword: passwordField('currentPassword', 1), newPassword });
export const resendEmailVerificationBody = z.object({ email });
export const verifyEmailVerificationBody = z.object({ email, code: verificationCode });
