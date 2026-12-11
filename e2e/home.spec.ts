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
