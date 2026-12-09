import { NextResponse } from 'next/server';
import { z } from 'zod';
import { findUserByEmail } from '@/lib/users';
import { verifyPassword } from '@/lib/password';
import { createSessionToken, sessionCookieOptions, SESSION_COOKIE } from '@/lib/session';
import { isBlocked, registerFailure, resetFailures } from '@/lib/rate-limit';
import { readJson, validationError, jsonError } from '@/lib/http';

const loginSchema = z.object({
  email: z.string({ error: 'Adres e-mail jest wymagany' }).trim().email('Podaj poprawny adres e-mail').max(120),
  password: z.string({ error: 'Hasło jest wymagane' }).min(1, 'Hasło jest wymagane').max(200),
});

export async function POST(request) {
  const { data, error } = await readJson(request);
  if (error) return error;

  const parsed = loginSchema.safeParse(data);
  if (!parsed.success) return validationError(parsed.error);
  const { email, password } = parsed.data;

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  const limitKey = `${ip}:${email.toLowerCase()}`;
  if (isBlocked(limitKey)) {
    return jsonError(429, 'Zbyt wiele nieudanych prób logowania. Spróbuj ponownie za 15 minut.');
  }

  const user = findUserByEmail(email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    registerFailure(limitKey);
    return jsonError(401, 'Nieprawidłowy e-mail lub hasło');
  }

  resetFailures(limitKey);
  const response = NextResponse.json({ id: user.id, email: user.email, name: user.name });
  response.cookies.set(SESSION_COOKIE, createSessionToken(user), sessionCookieOptions());
  return response;
}
