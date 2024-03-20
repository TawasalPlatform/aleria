import { updateSession } from "@/supabase/middleware";
import { createClient } from "@/supabase/server";
import { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  const supabase = createClient();

  const { nextUrl } = req;

  const isLoggedIn = (await supabase.auth.getUser()).data.user;
  const isAuthRoute = ["/auth/sign-in", "/auth/sign-up"].includes(
    nextUrl.pathname,
  );

  if (isAuthRoute) {
    if (isLoggedIn) {
      return Response.redirect(new URL("/", nextUrl));
    }
  } else {
    if (!isLoggedIn) {
      return Response.redirect(new URL("/auth/sign-in", nextUrl));
    }
  }

  if (process.env.NODE_ENV === "production" && nextUrl.pathname === "/logs") {
    return Response.redirect(new URL("/", req.url));
  }

  return await updateSession(req);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * Feel free to modify this pattern to include more paths.
     */
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
