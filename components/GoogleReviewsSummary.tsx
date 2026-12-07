"use client";

import { Star } from "lucide-react";
import { messages } from "@/i18n/messages";
import type { Locale } from "@/i18n/config";

export type VerifiedGoogleRating = { rating: number; userRatingCount: number };

export function GoogleReviewsSummary({ summary, locale }: { summary?: VerifiedGoogleRating; locale: Locale }) {
  const t = messages[locale];
  if (summary && Number.isFinite(summary.rating) && summary.rating >= 1 && summary.rating <= 5 &&
      Number.isSafeInteger(summary.userRatingCount) && summary.userRatingCount > 0) {
    const rating = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(summary.rating);
    const count = new Intl.NumberFormat(locale).format(summary.userRatingCount);
    return (
      <div className="review-score">
        <strong>{t.reviews.average.replace("{rating}", rating)}</strong>
        <div className="review-stars" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((index) => (
            <span key={index}>
              <Star />
              <Star fill="currentColor" style={{ clipPath: `inset(0 ${100 * (1 - Math.max(0, Math.min(1, summary.rating - index)))}% 0 0)` }} />
            </span>
          ))}
        </div>
        <span>{(summary.userRatingCount === 1 ? t.reviews.singular : t.reviews.plural).replace("{count}", count)}</span>
        <small lang="en">Google Maps</small>
      </div>
    );
  }

  return null;
}
