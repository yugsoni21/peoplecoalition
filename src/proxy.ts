import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { nextUrl } = req;
  if (nextUrl.pathname === "/admin/login") return NextResponse.next();
  if (!req.auth?.user) {
    const url = new URL("/admin/login", nextUrl.origin);
    url.searchParams.set("callbackUrl", nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  if (req.auth.user.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/", nextUrl.origin));
  }
  return NextResponse.next();
});

export const config = {
  matcher: ["/admin/:path*"],
};
