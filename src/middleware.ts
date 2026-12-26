import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const COOKIE_NAME = "admin_session";
const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "rahasia_default_ganti_di_env_local_32_karakter",
);

async function hasValidToken(token?: string) {
  if (!token) return false;
  try {
    await jwtVerify(token, SECRET);
    return true;
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isLoginPage = pathname === "/admin/login";
  const isValid = await hasValidToken(request.cookies.get(COOKIE_NAME)?.value);

  if (pathname.startsWith("/admin")) {
    if (!isValid && !isLoginPage) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    if (isValid && isLoginPage) {
      return NextResponse.redirect(new URL("/admin/dashboard", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
