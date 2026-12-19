import { NextResponse } from "next/server";
import { authenticate, createSessionToken, COOKIE_NAME, SESSION_SECONDS } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!rateLimit(`login:${ip}`, 10, 60_000)) {
    return NextResponse.json({ error: "Too many attempts. Wait a minute and try again." }, { status: 429 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Send a JSON body with email and password." }, { status: 400 });
  }
  const { email, password } = (body ?? {}) as Record<string, unknown>;
  if (typeof email !== "string" || typeof password !== "string" || !email || !password || email.length > 200 || password.length > 200) {
    return NextResponse.json({ error: "Enter your email and password." }, { status: 400 });
  }
  const user = authenticate(email, password);
  if (!user) return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });

  const res = NextResponse.json({ email: user.email, role: user.role });
  res.cookies.set(COOKIE_NAME, await createSessionToken(user.email, user.role), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  return res;
}
