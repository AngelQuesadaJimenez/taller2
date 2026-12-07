import { expect, test } from "@playwright/test";
import { onRequestGet } from "../../functions/api/google-rating";
import { reviewPlaceId } from "../../data/business.config";

test("el conector valida la ficha y devuelve solo el promedio y el total", async () => {
  const original = globalThis.fetch;
  const urls: string[] = [];
  let placeId = reviewPlaceId;
  globalThis.fetch = async (url, init) => {
    urls.push(String(url));
    if (String(url).endsWith("/token")) {
      expect(init?.method).toBe("POST");
      return Response.json({ access_token: "fixture" });
    }
    expect(init?.headers).toEqual({ Authorization: "Bearer fixture" });
    if (String(url).includes("businessinformation")) return Response.json({ metadata: { placeId } });
    expect(new URL(String(url)).searchParams.get("fields")).toBe("averageRating,totalReviewCount");
    return Response.json({ averageRating: 4.3, totalReviewCount: 17, reviews: ["private fixture"] });
  };
  try {
    expect(await (await onRequestGet({ env: {} })).json()).toBeNull();
    expect(urls).toHaveLength(0);
    const env = { GBP_CLIENT_ID: "client", GBP_CLIENT_SECRET: "secret", GBP_REFRESH_TOKEN: "refresh", GBP_LOCATION: "accounts/1/locations/2" };
    const [first, concurrent] = await Promise.all([onRequestGet({ env }), onRequestGet({ env })]);
    expect(await first.json()).toEqual({ rating: 4.3, userRatingCount: 17 });
    expect(await concurrent.json()).toEqual({ rating: 4.3, userRatingCount: 17 });
    await onRequestGet({ env });
    expect(urls).toHaveLength(3);
    placeId = "different";
    expect(await (await onRequestGet({ env: { ...env, GBP_LOCATION: "accounts/1/locations/3" } })).json()).toBeNull();
    expect(urls).toHaveLength(5);
    globalThis.fetch = async () => Response.json({}, { status: 429 });
    expect(await (await onRequestGet({ env: { ...env, GBP_LOCATION: "accounts/1/locations/4" } })).json()).toBeNull();
  } finally { globalThis.fetch = original; }
});
