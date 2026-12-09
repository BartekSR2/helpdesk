import { NextResponse } from 'next/server';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/session';

const PUBLIC_PAGES = ['/logowanie'];
const PUBLIC_API = ['/api/auth/login', '/api/auth/logout'];
const MUTATING_METHODS = ['POST', 'PUT', 'PATCH', 'DELETE'];

export function proxy(request) {
  const { pathname, search } = request.nextUrl;
  const isApi = pathname.startsWith('/api/');

  if (isApi && MUTATING_METHODS.includes(request.method)) {
    const origin = request.headers.get('origin');
    if (origin && hostOf(origin) !== request.headers.get('host')) {
      return NextResponse.json({ error: 'Żądanie z niedozwolonej domeny' }, { status: 403 });
    }
  }

  const user = verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);

  if (PUBLIC_API.includes(pathname)) return NextResponse.next();

  if (PUBLIC_PAGES.includes(pathname)) {
    return user ? NextResponse.redirect(new URL('/', request.url)) : NextResponse.next();
  }

  if (!user) {
    if (isApi) {
      return NextResponse.json({ error: 'Wymagane zalogowanie' }, { status: 401 });
    }
    const loginUrl = new URL('/logowanie', request.url);
    loginUrl.searchParams.set('next', pathname + search);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

function hostOf(origin) {
  try {
    return new URL(origin).host;
  } catch {
    return null;
  }
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.svg).*)'],
};
