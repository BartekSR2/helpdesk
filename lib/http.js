import { NextResponse } from 'next/server';
import { formatZodError } from './validation';

export function jsonError(status, message, details) {
  return NextResponse.json(details ? { error: message, details } : { error: message }, { status });
}

export const badRequest = (message, details) => jsonError(400, message, details);
export const notFound = (message = 'Nie znaleziono zasobu') => jsonError(404, message);

export function validationError(zodError) {
  return badRequest('Niepoprawne dane wejściowe', formatZodError(zodError));
}

export async function readJson(request) {
  const contentType = request.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    return { error: jsonError(415, 'Wymagany nagłówek Content-Type: application/json') };
  }
  try {
    return { data: await request.json() };
  } catch {
    return { error: badRequest('Ciało żądania nie jest poprawnym JSON-em') };
  }
}

export function parseId(value) {
  return /^[1-9]\d{0,9}$/.test(value) ? Number(value) : null;
}
