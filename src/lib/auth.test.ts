import { describe, expect, it } from "vitest";
import { authenticate, createSessionToken, verifySessionToken } from "./auth";

describe("session tokens", () => {
  it("round-trips a valid session", async () => {
    const token = await createSessionToken("admin@tally.test", "admin");
    expect(await verifySessionToken(token)).toMatchObject({ email: "admin@tally.test", role: "admin" });
  });
  it("rejects a tampered payload", async () => {
    const [, sig] = (await createSessionToken("agent@tally.test", "agent")).split(".");
    const forged = btoa(JSON.stringify({ email: "agent@tally.test", role: "admin", exp: 9999999999 })).replace(/=+$/, "");
    expect(await verifySessionToken(`${forged}.${sig}`)).toBeNull();
  });
  it("rejects expired tokens and garbage", async () => {
    const token = await createSessionToken("admin@tally.test", "admin", Date.now() - 9 * 3600 * 1000);
    expect(await verifySessionToken(token)).toBeNull();
    expect(await verifySessionToken("nope")).toBeNull();
    expect(await verifySessionToken(undefined)).toBeNull();
  });
});

describe("authenticate", () => {
  it("accepts correct credentials", () => {
    expect(authenticate("Agent@tally.test", "agent-pass")).toEqual({ email: "agent@tally.test", role: "agent" });
  });
  it("rejects wrong passwords and unknown users", () => {
    expect(authenticate("agent@tally.test", "wrong")).toBeNull();
    expect(authenticate("who@tally.test", "agent-pass")).toBeNull();
  });
});
