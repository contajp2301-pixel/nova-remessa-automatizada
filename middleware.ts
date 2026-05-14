import { auth } from '@/lib/auth';
import { NextResponse } from 'next/server';

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const isAuthPage = nextUrl.pathname.startsWith('/login') || nextUrl.pathname.startsWith('/invite');
  const isPendingPage = nextUrl.pathname === '/pending';
  
  // Allow access to auth pages, pending page, and API routes
  if (isAuthPage || isPendingPage || nextUrl.pathname.startsWith('/api')) {
    if (isLoggedIn && nextUrl.pathname === '/login') {
      // If logged in and trying to access login, redirect to home
      return NextResponse.redirect(new URL('/', nextUrl));
    }
    return NextResponse.next();
  }
  
  // If not logged in, redirect to login
  if (!isLoggedIn) {
    return NextResponse.redirect(new URL('/login', nextUrl));
  }
  
  return NextResponse.next();
});

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};
