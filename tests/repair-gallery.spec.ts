import { messages } from "../i18n/messages";
import { expect, test } from "./map-fixture";

for (const locale of ["es", "en"] as const) {
  for (const theme of ["light", "dark"] as const) {
    test(`galería, comparaciones y contacto · ${locale} · ${theme}`, async ({ page, isMobile }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      await page.goto("/" + locale + "/#reparaciones");
      const gallery = page.locator("#reparaciones");
      const copy = messages[locale].home;
      const photos = gallery.locator(".repair-spread img");
      const inquiry = gallery.getByRole("link", { name: copy.repairCta });
      await expect(gallery.getByRole("heading", { name: copy.repairs })).toBeVisible();
      await expect(gallery.locator(".section-eyebrow")).toHaveText(copy.repairEyebrow);
      await expect(inquiry).toHaveAttribute("href", "#contacto");
      await expect(photos).toHaveCount(4);

      for (const width of isMobile ? [320, 375, 390] : [768, 1024, 1440, 1920]) {
        await test.step(width + " px", async () => {
          await page.setViewportSize({ width, height: 900 });
          const [lead, first, second, third] = await photos.evaluateAll(nodes => nodes.map(node => {
            const { x, y, width, height, bottom, right } = node.getBoundingClientRect();
            return { x, y, width, height, bottom, right };
          }));
          expect(lead.width).toBeGreaterThan(first.width);
          if (width >= 1024) {
            expect(first.x).toBeGreaterThan(lead.right);
            expect(Math.abs(first.y - lead.y)).toBeLessThan(2);
            expect(third.y).toBeGreaterThan(second.bottom);
          } else if (width === 768) {
            expect(first.y).toBeGreaterThan(lead.bottom);
            expect(second.x).toBeGreaterThan(first.right);
            expect(third.x).toBeGreaterThan(second.right);
            expect(first.width).toBeGreaterThan(165);
          } else {
            expect(first.y).toBeGreaterThan(lead.bottom);
            expect(second.y).toBeGreaterThan(first.bottom);
            expect(third.y).toBeGreaterThan(second.bottom);
          }
          expect(await gallery.evaluate(node => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
          await expect.poll(() => inquiry.evaluate(link => {
            // Measure the link at the current breakpoint after centering it in the same layout pass.
            link.scrollIntoView({ behavior: "instant", block: "center", inline: "nearest" });
            const rect = link.getBoundingClientRect();
            const target = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
            return { touchSize: rect.height >= 44, receivesPointer: link.contains(target) };
          })).toEqual({ touchSize: true, receivesPointer: true });
        });
      }

      await gallery.locator("summary").focus();
      await page.keyboard.press("Enter");
      const links = gallery.locator("figure a");
      await expect(gallery.locator("figure:visible")).toHaveCount(8);
      expect(new Set(await links.evaluateAll(nodes => nodes.map(node => node.getAttribute("href")))).size).toBe(8);
      for (const img of await gallery.locator("figure img").all()) {
        await img.scrollIntoViewIfNeeded();
        await expect(img).toHaveAttribute("alt", /\S/);
        await expect.poll(() => img.evaluate(node => (node as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
        const drift = await img.evaluate(node => {
          const image = node as HTMLImageElement;
          const box = image.getBoundingClientRect();
          return Math.abs(box.height - box.width * image.naturalHeight / image.naturalWidth);
        });
        expect(drift).toBeLessThan(2);
        await expect(img).toHaveCSS("transform", "none");
      }
      await gallery.locator("summary").press("Enter");
      await expect(gallery.locator("figure:visible")).toHaveCount(4);
      await inquiry.focus();
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(new RegExp("/" + locale + "/#contacto$"));
      await expect(page.locator("#contacto h2")).toBeInViewport();
    });
  }
}
