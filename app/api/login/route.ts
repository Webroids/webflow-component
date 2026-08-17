import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, checkPassword, createSessionToken, missingAuthEnv } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const password = String(form.get("password") ?? "");
  const next = String(form.get("next") ?? "/");

  // Without these the handler would throw and the browser would show a bare
  // "page isn't working" with no clue that env vars are the cause.
  const missing = missingAuthEnv();
  if (missing.length) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?error=config&missing=${encodeURIComponent(missing.join(","))}`;
    return NextResponse.redirect(url, { status: 303 });
  }

  if (!checkPassword(password)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?error=1${next !== "/" ? `&next=${encodeURIComponent(next)}` : ""}`;
    return NextResponse.redirect(url, { status: 303 });
  }

  const { value, maxAge } = await createSessionToken();
  const url = request.nextUrl.clone();
  url.pathname = next.startsWith("/") ? next : "/";
  url.search = "";
  const response = NextResponse.redirect(url, { status: 303 });
  response.cookies.set(SESSION_COOKIE, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  });
  return response;
}

export async function DELETE(request: NextRequest) {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, "", { path: "/", maxAge: 0 });
  return response;
}
