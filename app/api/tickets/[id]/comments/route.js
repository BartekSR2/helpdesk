import { NextResponse } from 'next/server';
import { getTicket, listComments, createComment } from '@/lib/repository';
import { commentSchema } from '@/lib/validation';
import { readJson, validationError, badRequest, notFound, parseId } from '@/lib/http';

const INVALID_ID = 'Identyfikator zgłoszenia musi być dodatnią liczbą całkowitą';
const NOT_FOUND = 'Zgłoszenie o podanym identyfikatorze nie istnieje';

export async function GET(request, { params }) {
  const ticketId = parseId((await params).id);
  if (!ticketId) return badRequest(INVALID_ID);
  if (!getTicket(ticketId)) return notFound(NOT_FOUND);

  return NextResponse.json(listComments(ticketId));
}

export async function POST(request, { params }) {
  const ticketId = parseId((await params).id);
  if (!ticketId) return badRequest(INVALID_ID);
  if (!getTicket(ticketId)) return notFound(NOT_FOUND);

  const { data, error } = await readJson(request);
  if (error) return error;

  const parsed = commentSchema.safeParse(data);
  if (!parsed.success) return validationError(parsed.error);

  const comment = createComment(ticketId, parsed.data);
  return NextResponse.json(comment, {
    status: 201,
    headers: { Location: `/api/tickets/${ticketId}/comments/${comment.id}` },
  });
}
