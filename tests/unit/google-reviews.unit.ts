import { expect, test } from "@playwright/test";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { GoogleReviewsSummary, type VerifiedGoogleRating } from "../../components/GoogleReviewsSummary";

function render(summary: VerifiedGoogleRating) {
  return renderToStaticMarkup(createElement(GoogleReviewsSummary, { summary, locale: "en" }));
}

test("una valoración verificada se expresa como texto y cinco estrellas con relleno proporcional", () => {
  const html = render({ rating: 4.5, userRatingCount: 1002 });
  expect(html).toContain("4.5 out of 5");
  expect(html).toContain("1,002 ratings");
  expect(html.match(/clip-path:/g)).toHaveLength(5);
  expect(html).toContain("inset(0 50% 0 0)");
  expect(html).toContain("Google Maps");
  expect(html).not.toContain("<iframe");
});

test("datos inválidos o sin valoraciones omiten el resumen de estrellas", () => {
  for (const summary of [{ rating: 0, userRatingCount: 0 }, { rating: 6, userRatingCount: 2 }, { rating: 4, userRatingCount: -1 }]) {
    const html = render(summary);
    expect(html).not.toContain("<iframe");
    expect(html).not.toContain("review-stars");
  }
});
