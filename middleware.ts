import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// TEMPORARY: Middleware disabled for testing
// This allows all routes to work without authentication checks
// Use this to test if the issue is with middleware or API routes

export function middleware(request: NextRequest) {
  // Simply allow all requests to pass through
  return NextResponse.next();
}

// Run on all routes
export const config = {
  matcher: '/((?!api|_next/static|_next/image|favicon.ico).*)',
};