import { z } from 'zod';
import { email, name } from '../auth/auth.validation.js';

export const avatars = {
  FINDER: ['school', 'face', 'coffee', 'menu_book', 'pets'],
  RECRUITER: ['storefront', 'business', 'local_cafe', 'restaurant'],
};

const optionalText = z.string().trim().max(191).transform(value => value || null).nullable();

export const profilePatch = z.strictObject({
  name,
  email,
  age: z.number().int().min(1).max(120).nullable(),
  phone: optionalText,
  gender: z.enum(['female', 'male', 'non-binary', 'prefer-not']).nullable(),
  bio: optionalText,
  avatar: z.enum([...avatars.FINDER, ...avatars.RECRUITER]).nullable(),
  availableToHire: z.boolean(),
}).partial().refine(value => Object.keys(value).length > 0, 'Provide at least one profile field');
