import { NextRequest, NextResponse } from "next/server";
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'

export const config = {
  matcher: ["/", "/create", "/chat", "/chat/:id*", "/api/chat", "/logs"],
};

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const supabase = createMiddlewareClient({ req, res });

  const { data, error } = await supabase.auth.refreshSession();
  const { session, user } = data;
  const { pathname } = req.nextUrl

  if (process.env.NODE_ENV === "production" && pathname === '/logs') {
    return NextResponse.redirect(new URL('/', req.url))
  }

  if (!user) {
    return NextResponse.redirect(new URL('/auth/sign-in', req.url))
  }
  if (error) {
    console.log('error: ', error)
  }
  return res;
}
