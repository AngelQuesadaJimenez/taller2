import type { Page } from "@playwright/test";

export async function openNavigation(page: Page) {
  const toggle = page.locator(".mobile-nav-toggle");
  if (await toggle.isVisible() && await toggle.getAttribute("aria-expanded") === "false") {
    await page.locator('#contacto button[type="submit"]:enabled').waitFor();
    await toggle.focus();
    await toggle.press("Enter");
    await page.locator('#header-panel[data-open="true"]').waitFor();
  }
}
