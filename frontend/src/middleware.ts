import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const rateLimit = new Map<string, { count: number; reset: number }>();
const WINDOW = 60 * 1000; // 1 Minute
const MAX = 100; // 100 Requests pro Minute

export function middleware(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
  const now = Date.now();
  const entry = rateLimit.get(ip);

  if (entry) {
    if (now > entry.reset) {
      rateLimit.set(ip, { count: 1, reset: now + WINDOW });
    } else if (entry.count >= MAX) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429 }
      );
    } else {
      entry.count++;
    }
  } else {
    rateLimit.set(ip, { count: 1, reset: now + WINDOW });
  }

  return NextResponse.next();
}

export const config = {
  matcher: '/api/:path*',
};
