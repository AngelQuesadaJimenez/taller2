import AxeBuilder from "@axe-core/playwright";
import { messages } from "../i18n/messages";
import { expect, test } from "./map-fixture";

for (const locale of ["es", "en"] as const) {
  for (const theme of ["light", "dark"] as const) {
    test(`composición y controles de contacto · ${locale} · ${theme}`, async ({ page, isMobile }) => {
      test.setTimeout(60_000);
      const widths = isMobile ? [320, 375, 390] : [768, 1024, 1440, 1920];
      const t = messages[locale];
      const pageErrors: string[] = [];
      page.on("pageerror", error => pageErrors.push(error.message));
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      await page.goto("/" + locale + "/#contacto");
      const section = page.getByRole("region", { name: t.home.contact.title });
      const form = section.locator("form");
      const submit = form.getByRole("button", { name: t.form.submit });
      const mode = form.getByRole("combobox", { name: t.form.vehicleMode, exact: true });
      await expect(submit).toBeEnabled();
      await page.evaluate(() => document.fonts.ready);

      for (const width of widths) {
        await test.step(width + " px", async () => {
          await page.setViewportSize({ width, height: isMobile ? 844 : 900 });
          await mode.selectOption("");
          const bounds = await section.locator(".contact-layout").evaluate(panel => {
            const box = (selector: string) => {
              const element = panel.querySelector(selector)!;
              const b = element.getBoundingClientRect();
              return { x: b.left, y: b.top, right: b.right, bottom: b.bottom, width: b.width, height: b.height };
            };
            const cta = panel.querySelector("button[type=submit]")!;
            const label = Array.from(cta.childNodes).find(n => n.nodeType === Node.TEXT_NODE && n.textContent?.trim())!;
            const range = document.createRange();
            range.selectNodeContents(label);
            const text = range.getBoundingClientRect();
            const icon = box(".contact-submit .brand-icon");
            return {
              intro: box(".contact-intro"), form: box("form"), channels: box(".contact-phones"),
              name: box("[name=name]"), intent: box("[name=intent]"), part: box("[name=component]"),
              mode: box("[name=vehicleMode]"), button: box("button[type=submit]"),
              textLines: range.getClientRects().length, iconPrecedesText: icon.right <= text.left + 1,
              overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            };
          });
          expect(bounds.overflow).toBe(0);
          if (width >= 1024) {
            expect(bounds.form.x).toBeGreaterThan(bounds.intro.right);
            expect(Math.abs(bounds.intro.y - bounds.form.y)).toBeLessThan(2);
            expect(bounds.form.width / (bounds.intro.width + bounds.form.width)).toBeCloseTo(.6, 1);
          } else {
            expect(bounds.form.y).toBeGreaterThan(bounds.intro.bottom);
            expect(bounds.channels.y).toBeGreaterThan(bounds.form.bottom);
          }
          if (width >= 768) {
            expect(bounds.name.y).toBe(bounds.intent.y);
            expect(bounds.part.y).toBe(bounds.mode.y);
          } else {
            expect(bounds.intent.y).toBeGreaterThan(bounds.name.bottom);
            expect(bounds.mode.y).toBeGreaterThan(bounds.part.bottom);
          }
          expect(bounds.mode.height).toBe(bounds.name.height);
          expect(bounds.button.width).toBeCloseTo(bounds.form.width, 0);
          expect(bounds.button.height).toBeGreaterThanOrEqual(44);
          expect(bounds.textLines).toBe(1);
          expect(bounds.iconPrecedesText).toBe(true);
          await expect(section.locator(".contact-phones a")).toHaveCount(3);
          await mode.selectOption("plate");
          await expect(form.getByLabel(t.form.plate, { exact: true })).toBeVisible();
          await mode.selectOption("details");
          await expect(form.getByLabel(t.form.make, { exact: true })).toBeVisible();
          await expect(form.locator("[name=plate]")).toBeDisabled();
          expect(await form.evaluate(f => f.scrollWidth <= f.clientWidth + 1)).toBe(true);
        });
      }
      const axe = await new AxeBuilder({ page }).include("#contacto").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      expect(axe.violations).toEqual([]);
      expect(pageErrors).toEqual([]);
    });
  }
}
