import { NextResponse } from 'next/server';
import { listTickets, createTicket } from '@/lib/repository';
import { ticketSchema, ticketQuerySchema } from '@/lib/validation';
import { readJson, validationError } from '@/lib/http';

export async function GET(request) {
  const query = Object.fromEntries(request.nextUrl.searchParams);
  for (const key of Object.keys(query)) if (query[key] === '') delete query[key];

  const parsed = ticketQuerySchema.safeParse(query);
  if (!parsed.success) return validationError(parsed.error);

  return NextResponse.json(listTickets(parsed.data));
}

export async function POST(request) {
  const { data, error } = await readJson(request);
  if (error) return error;

  const parsed = ticketSchema.safeParse(data);
  if (!parsed.success) return validationError(parsed.error);

  const ticket = createTicket(parsed.data);
  return NextResponse.json(ticket, {
    status: 201,
    headers: { Location: `/api/tickets/${ticket.id}` },
  });
}
