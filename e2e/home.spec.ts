import { expect, test } from "@playwright/test";

test("clinic landing page displays official identity", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", {
    name: "Kartikey Physiotherapy & Rehabilitation Clinic"
  })).toBeVisible();
  await expect(page.getByText("BPT/029", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Clinic Staff Login" })).toHaveAttribute("href", "/login");
  await expect(page.getByRole("link", { name: "Clinic Staff Login" })).toHaveCSS("color", "rgb(255, 255, 255)");
  await expect(page.getByRole("link", { name: "Clinic Staff Login" })).toHaveCSS("background-color", "rgb(18, 60, 189)");
});

test("health endpoint responds", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.ok()).toBeTruthy();
  const body = await response.json();
  expect(body.status).toBe("ok");
});

test("clinic staff login form is readable and usable", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "Clinic Staff Login" })).toBeVisible();
  await expect(page.getByLabel("Account email")).toBeVisible();
  await expect(page.getByLabel("Email for password reset")).toBeVisible();
  await expect(page.getByLabel("Account email")).toHaveValue("");
  await expect(page.getByLabel("Email for password reset")).toHaveValue("");
  await expect(page.getByLabel("Password", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign In Securely" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Send Password Reset Email" })).toBeVisible();
  await expect(page.getByText("For authorized clinic staff only.", { exact: false })).toBeVisible();
});

test("login page fits a mobile viewport without horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "Clinic Staff Login" })).toBeVisible();
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth
  }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
});

test("private clinic modules redirect unauthenticated visitors to login", async ({ page }) => {
  for (const path of ["/dashboard", "/patients", "/opd", "/billing", "/payments", "/home-visits", "/appointments", "/exercises", "/reports", "/settings"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/login(?:\?.*)?$/);
    await expect(page.getByRole("heading", { name: "Clinic Staff Login" })).toBeVisible();
  }
});
