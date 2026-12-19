import { expect, test } from "@playwright/test";

const ADMIN = { email: "admin@tally.test", password: "e2e-admin-pass" };
const AGENT = { email: "agent@tally.test", password: "e2e-agent-pass" };

async function signIn(page: import("@playwright/test").Page, u: { email: string; password: string }) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(u.email);
  await page.getByLabel("Password").fill(u.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

test("protected pages redirect to login", async ({ page }) => {
  await page.goto("/tickets");
  await expect(page).toHaveURL(/\/login\?next=%2Ftickets/);
});

test("protected API rejects anonymous requests", async ({ request }) => {
  expect((await request.get("/api/tickets")).status()).toBe(401);
  expect((await request.post("/api/chat", { data: { messages: [] } })).status()).toBe(401);
});

test("wrong password shows an error", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(ADMIN.email);
  await page.getByLabel("Password").fill("nope");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "incorrect" })).toBeVisible();
});

test("admin can search, filter, sort and paginate tickets", async ({ page }) => {
  await signIn(page, ADMIN);
  await page.goto("/tickets");
  await expect(page.getByRole("table")).toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByText(/page 2 of/)).toBeVisible();
  await page.getByLabel("Status").selectOption("resolved");
  await expect(page.getByText(/page 1 of/)).toBeVisible();
  await page.getByLabel("Search").fill("zzzz-nothing");
  await expect(page.getByText("No tickets match these filters")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByRole("table")).toBeVisible();
});

test("agents only see their own tickets via the API", async ({ page }) => {
  await signIn(page, AGENT);
  const res = await page.request.get("/api/tickets?pageSize=50");
  const body = await res.json();
  expect(body.items.length).toBeGreaterThan(0);
  expect(body.items.every((t: { assignee: string }) => t.assignee === AGENT.email)).toBe(true);
});

test("assistant explains when AI isn't configured", async ({ page }) => {
  await signIn(page, ADMIN);
  await page.goto("/assistant");
  await page.getByLabel("Message").fill("Which tickets are urgent?");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "isn't configured" })).toBeVisible();
});

test("sign out returns to login", async ({ page }) => {
  await signIn(page, ADMIN);
  await page.goto("/dashboard");
  const menu = page.getByRole("button", { name: "Open menu" });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login/);
});
