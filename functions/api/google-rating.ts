import { reviewPlaceId } from "../../data/business.config";

type Bindings = {
  GBP_CLIENT_ID?: string;
  GBP_CLIENT_SECRET?: string;
  GBP_REFRESH_TOKEN?: string;
  GBP_LOCATION?: string;
};

async function googleJson(url: string, options: RequestInit) {
  const response = await fetch(url, { ...options, redirect: "error", signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error("Google unavailable");
  return response.json();
}

async function readSummary(env: Bindings, resource: string, location: string) {
  const token = await googleJson("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      client_id: env.GBP_CLIENT_ID!, client_secret: env.GBP_CLIENT_SECRET!,
      refresh_token: env.GBP_REFRESH_TOKEN!, grant_type: "refresh_token",
    }),
  });
  if (typeof token.access_token !== "string" || !token.access_token) throw new Error("Missing token");
  const headers = { Authorization: "Bearer " + token.access_token };
  const profile = await googleJson(
    "https://mybusinessbusinessinformation.googleapis.com/v1/" + location + "?readMask=metadata", { headers }
  );
  if (profile.metadata?.placeId !== reviewPlaceId) throw new Error("Wrong location");
  const data = await googleJson(
    "https://mybusiness.googleapis.com/v4/" + resource + "/reviews?pageSize=1&fields=averageRating,totalReviewCount", { headers }
  );
  const { averageRating: rating, totalReviewCount: userRatingCount } = data;
  if (!Number.isFinite(rating) || rating < 1 || rating > 5 || !Number.isSafeInteger(userRatingCount) || userRatingCount < 1) return null;
  return { rating: rating as number, userRatingCount: userRatingCount as number };
}

// Keep only the two public numbers in memory. Coalesce concurrent reads for this location.
let cached: { resource: string; expires: number; value: Awaited<ReturnType<typeof readSummary>> } | undefined;
let pending: { resource: string; result: ReturnType<typeof readSummary> } | undefined;

export async function onRequestGet({ env }: { env: Bindings }) {
  const resource = env.GBP_LOCATION ?? "";
  const location = /^accounts\/\d+\/(locations\/\d+)$/.exec(resource)?.[1];
  let value = null;
  if (location && env.GBP_CLIENT_ID && env.GBP_CLIENT_SECRET && env.GBP_REFRESH_TOKEN) {
    if (cached?.resource === resource && Date.now() < cached.expires) {
      value = cached.value;
    } else {
      if (pending?.resource !== resource) {
        const result = readSummary(env, resource, location).catch(() => null).then((summary) => {
          cached = { resource, value: summary, expires: Date.now() + (summary ? 3600000 : 60000) };
          if (pending?.resource === resource) pending = undefined;
          return summary;
        });
        pending = { resource, result };
      }
      value = await pending.result;
    }
  }
  return Response.json(value, { headers: { "Cache-Control": "no-store" } });
}
