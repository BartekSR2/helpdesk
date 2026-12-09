import { NextResponse } from 'next/server';
import { getTicket, updateTicket, deleteTicket } from '@/lib/repository';
import { ticketUpdateSchema, ticketPatchSchema } from '@/lib/validation';
import { readJson, validationError, badRequest, notFound, parseId } from '@/lib/http';

// od Next.js 15 params jest obiektem Promise
async function resolveId(params) {
  const { id } = await params;
  return parseId(id);
}

const INVALID_ID = 'Identyfikator zgłoszenia musi być dodatnią liczbą całkowitą';
const NOT_FOUND = 'Zgłoszenie o podanym identyfikatorze nie istnieje';

export async function GET(request, { params }) {
  const id = await resolveId(params);
  if (!id) return badRequest(INVALID_ID);

  const ticket = getTicket(id);
  if (!ticket) return notFound(NOT_FOUND);
  return NextResponse.json(ticket);
}

async function update(request, params, schema) {
  const id = await resolveId(params);
  if (!id) return badRequest(INVALID_ID);

  const { data, error } = await readJson(request);
  if (error) return error;

  const parsed = schema.safeParse(data);
  if (!parsed.success) return validationError(parsed.error);

  const ticket = updateTicket(id, parsed.data);
  if (!ticket) return notFound(NOT_FOUND);
  return NextResponse.json(ticket);
}

export async function PUT(request, { params }) {
  return update(request, params, ticketUpdateSchema);
}

export async function PATCH(request, { params }) {
  return update(request, params, ticketPatchSchema);
}

export async function DELETE(request, { params }) {
  const id = await resolveId(params);
  if (!id) return badRequest(INVALID_ID);

  if (!deleteTicket(id)) return notFound(NOT_FOUND);
  return new NextResponse(null, { status: 204 });
}
