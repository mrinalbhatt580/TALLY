import { cookies } from "next/headers";
import { COOKIE_NAME, verifySessionToken, type Session } from "./auth";

export async function getSession(): Promise<Session | null> {
  return verifySessionToken(cookies().get(COOKIE_NAME)?.value);
}
