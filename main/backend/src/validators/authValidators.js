import { z } from 'zod';

const email = z.string().trim().email().max(160).toLowerCase();
const password = z.string().min(6).max(128);

export const registerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(80),
    email,
    password
  }),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough()
});

export const loginSchema = z.object({
  body: z.object({
    email,
    password
  }),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough()
});

export const refreshSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(16)
  }),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough()
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email
  }),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough()
});

export const resetPasswordSchema = z.object({
  body: z.object({
    email,
    token: z.string().min(32).max(256),
    password
  }),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough()
});

export const verifyEmailSchema = z.object({
  body: z.object({
    email,
    token: z.string().min(32).max(256)
  }),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough()
});

export const updateProfileSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(2).max(80).optional(),
      email: email.optional(),
      username: z.string().trim().min(3).max(32).optional(),
      avatarUrl: z.string().max(6 * 1024 * 1024).optional(),
      coverUrl: z.string().max(6 * 1024 * 1024).optional(),
      avatarColor: z.string().trim().optional(),
      bio: z.string().max(240).optional(),
      level: z.string().trim().max(16).optional(),
      goal: z.string().trim().max(160).optional(),
      preferences: z.record(z.any()).optional()
    })
    .passthrough(),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough()
});
