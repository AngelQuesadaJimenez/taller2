import { expect, test } from "./map-fixture";
import { messages } from "../i18n/messages";

test("conserva ambas acciones sin cargar un mapa de reseñas", async ({ page }) => {
  await page.goto("/es/#resenas");
  const section = page.locator("#resenas");
  await expect(section.getByRole("heading", { name: messages.es.reviews.title })).toBeVisible();
  await expect(section.getByRole("link", { name: messages.es.reviews.read })).toHaveAttribute("href", /query_place_id=/);
  await expect(section.getByRole("link", { name: messages.es.reviews.write })).toHaveAttribute("href", /local\/writereview\?placeid=/);
  await expect(section.locator("iframe")).toHaveCount(0);
});
