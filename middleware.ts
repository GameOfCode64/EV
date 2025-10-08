import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { getToken } from "next-auth/jwt"

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Public paths
  if (
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/api/otp") ||
    pathname.startsWith("/api/updates") ||
    pathname.startsWith("/api/map") ||
    pathname === "/" ||
    pathname.startsWith("/_next")
  ) {
    return NextResponse.next()
  }

  const token = await getToken({ req, secret: process.env.AUTH_SECRET })
  const role = (token?.role as string | undefined) ?? "user"

  if (pathname.startsWith("/owner") && role !== "station_owner" && role !== "admin") {
    return NextResponse.redirect(new URL("/?error=forbidden", req.url))
  }
  if (pathname.startsWith("/admin") && role !== "admin") {
    return NextResponse.redirect(new URL("/?error=forbidden", req.url))
  }

  // /app requires any authenticated user
  if (pathname.startsWith("/app") && !token?.uid) {
    return NextResponse.redirect(new URL("/?error=auth", req.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next|public).*)"],
}
