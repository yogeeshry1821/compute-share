import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getSessionDeadline } from "@/lib/session-lifetime";

export async function proxy(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session || Date.now() >= getSessionDeadline(session.session.createdAt, session.session.expiresAt)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  runtime: "nodejs",
  matcher: ["/dashboard/:path*"],
};
