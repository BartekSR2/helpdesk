import { NextResponse } from 'next/server';
import { deleteComment } from '@/lib/repository';
import { badRequest, notFound, parseId } from '@/lib/http';

export async function DELETE(request, { params }) {
  const { id, commentId } = await params;
  const ticketId = parseId(id);
  const cId = parseId(commentId);
  if (!ticketId || !cId) return badRequest('Identyfikatory muszą być dodatnimi liczbami całkowitymi');

  if (!deleteComment(ticketId, cId)) return notFound('Komentarz nie istnieje');
  return new NextResponse(null, { status: 204 });
}
