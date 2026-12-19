// Stateless signed-cookie sessions using Web Crypto, so the same code runs in
// middleware (Edge runtime) and in route handlers (Node runtime).
export const COOKIE_NAME = "tally_session";
export const SESSION_SECONDS = 60 * 60 * 8;

export type Role = "admin" | "agent";
export interface Session {
  email: string;
  role: Role;
  exp: number; // unix seconds
}

const enc = new TextEncoder();

function secret(): string {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must be set to 32+ characters");
  return s;
}

function toB64Url(bytes: Uint8Array): string {
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64Url(s: string) {
  const pad = "=".repeat((4 - (s.length % 4)) % 4);
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/") + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function hmacKey() {
  return crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);
}

export async function createSessionToken(email: string, role: Role, now = Date.now()): Promise<string> {
  const session: Session = { email, role, exp: Math.floor(now / 1000) + SESSION_SECONDS };
  const payload = toB64Url(enc.encode(JSON.stringify(session)));
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(), enc.encode(payload));
  return `${payload}.${toB64Url(new Uint8Array(sig))}`;
}

export async function verifySessionToken(token: string | undefined, now = Date.now()): Promise<Session | null> {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  try {
    const ok = await crypto.subtle.verify("HMAC", await hmacKey(), fromB64Url(sig), enc.encode(payload));
    if (!ok) return null;
    const session = JSON.parse(new TextDecoder().decode(fromB64Url(payload))) as Session;
    if (session.role !== "admin" && session.role !== "agent") return null;
    if (typeof session.exp !== "number" || session.exp * 1000 < now) return null;
    return session;
  } catch {
    return null;
  }
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Demo accounts. Passwords come from the environment, never from source. */
export function authenticate(email: string, password: string): { email: string; role: Role } | null {
  const accounts: { email: string; role: Role; password?: string }[] = [
    { email: "admin@tally.test", role: "admin", password: process.env.DEMO_ADMIN_PASSWORD },
    { email: "agent@tally.test", role: "agent", password: process.env.DEMO_AGENT_PASSWORD },
  ];
  const match = accounts.find((a) => a.email === email.trim().toLowerCase());
  if (!match || !match.password || !safeEqual(match.password, password)) return null;
  return { email: match.email, role: match.role };
}
