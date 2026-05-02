// src/middleware.ts
// Next.js Edge Middleware — protects dashboard routes and redirects
// unauthenticated users to /login.
// JWT verification is done via the jose library (Edge-compatible).
// NOTE: jsonwebtoken is Node.js only and cannot run in Edge runtime,
// so we use jose here exclusively for token verification.

import { NextRequest, NextResponse } from "next/server";
import { joseVerify } from "./middleware.helpers";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Only protect dashboard routes
  if (!pathname.startsWith("/dashboard")) {
    return NextResponse.next();
  }

  const token =
    request.cookies.get("token")?.value ||
    request.headers.get("Authorization")?.replace("Bearer ", "");

  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const payload = await joseVerify(token);
  if (!payload) {
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete("token");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
