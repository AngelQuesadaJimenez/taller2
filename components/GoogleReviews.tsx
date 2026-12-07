"use client";

import { GoogleReviewsSummary, type VerifiedGoogleRating } from "@/components/GoogleReviewsSummary";
import { GlassButton } from "@/components/ui/Button";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { GlassSection } from "@/components/ui/GlassSection";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { usePreferences } from "@/components/Preferences";
import { businessLocation, reviewPlaceId } from "@/data/business.config";

export function GoogleReviews({ summary }: { summary?: VerifiedGoogleRating }) {
  const { t, locale } = usePreferences();
  const profileQuery = new URLSearchParams({ api: "1", query: businessLocation.name, query_place_id: reviewPlaceId });
  return (
    <GlassSection id="resenas" className="wrap reviews-section" aria-labelledby="resenas-titulo">
      <GlassPanel className="reviews-panel">
        <SectionHeading id="resenas-titulo" title={t.reviews.title} description={t.reviews.description} />
        <GoogleReviewsSummary summary={summary} locale={locale} />
        <div className="reviews-actions">
          <GlassButton href={`https://www.google.com/maps/search/?${profileQuery}`} variant="secondary">
            {t.reviews.read}
          </GlassButton>
          <GlassButton href={`https://search.google.com/local/writereview?placeid=${reviewPlaceId}`} variant="glass">
            {t.reviews.write}
          </GlassButton>
        </div>
      </GlassPanel>
    </GlassSection>
  );
}
