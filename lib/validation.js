import { z } from 'zod';
import { STATUS_CODES, PRIORITY_CODES, SORT_FIELDS, DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from './constants';

export const ticketSchema = z.object({
  title: z
    .string({ error: 'Tytuł jest wymagany' })
    .trim()
    .min(5, 'Tytuł musi mieć co najmniej 5 znaków')
    .max(120, 'Tytuł może mieć najwyżej 120 znaków'),
  description: z
    .string({ error: 'Opis jest wymagany' })
    .trim()
    .min(10, 'Opis musi mieć co najmniej 10 znaków')
    .max(2000, 'Opis może mieć najwyżej 2000 znaków'),
  requester: z
    .string({ error: 'Zgłaszający jest wymagany' })
    .trim()
    .min(2, 'Imię i nazwisko zgłaszającego musi mieć co najmniej 2 znaki')
    .max(80, 'Imię i nazwisko zgłaszającego może mieć najwyżej 80 znaków'),
  priority: z.enum(PRIORITY_CODES, {
    error: `Priorytet musi mieć jedną z wartości: ${PRIORITY_CODES.join(', ')}`,
  }),
  status: z
    .enum(STATUS_CODES, {
      error: `Status musi mieć jedną z wartości: ${STATUS_CODES.join(', ')}`,
    })
    .default('new'),
});

export const ticketUpdateSchema = ticketSchema.extend({
  status: ticketSchema.shape.status.unwrap(),
});

export const ticketPatchSchema = ticketUpdateSchema.partial().refine((data) => Object.keys(data).length > 0, {
  message: 'Podaj co najmniej jedno pole do zmiany',
});

export const commentSchema = z.object({
  author: z
    .string({ error: 'Autor jest wymagany' })
    .trim()
    .min(2, 'Autor musi mieć co najmniej 2 znaki')
    .max(80, 'Autor może mieć najwyżej 80 znaków'),
  content: z
    .string({ error: 'Treść komentarza jest wymagana' })
    .trim()
    .min(2, 'Komentarz musi mieć co najmniej 2 znaki')
    .max(1000, 'Komentarz może mieć najwyżej 1000 znaków'),
});

export const ticketQuerySchema = z.object({
  q: z.string().trim().max(100, 'Fraza wyszukiwania może mieć najwyżej 100 znaków').optional(),
  status: z.enum(STATUS_CODES, { error: 'Nieznany status' }).optional(),
  priority: z.enum(PRIORITY_CODES, { error: 'Nieznany priorytet' }).optional(),
  sort: z
    .enum(Object.keys(SORT_FIELDS), {
      error: `Sortowanie możliwe po: ${Object.keys(SORT_FIELDS).join(', ')}`,
    })
    .default('created_at'),
  order: z.enum(['asc', 'desc'], { error: 'order musi mieć wartość asc lub desc' }).default('desc'),
  page: z.coerce
    .number({ error: 'page musi być liczbą' })
    .int('page musi być liczbą całkowitą')
    .min(1, 'page musi być większe od 0')
    .default(1),
  limit: z.coerce
    .number({ error: 'limit musi być liczbą' })
    .int('limit musi być liczbą całkowitą')
    .min(1, 'limit musi być większy od 0')
    .max(MAX_PAGE_SIZE, `limit może wynosić najwyżej ${MAX_PAGE_SIZE}`)
    .default(DEFAULT_PAGE_SIZE),
});

export function formatZodError(error) {
  const details = {};
  for (const issue of error.issues) {
    const field = issue.path.length > 0 ? issue.path.join('.') : '_form';
    if (!details[field]) details[field] = issue.message;
  }
  return details;
}
