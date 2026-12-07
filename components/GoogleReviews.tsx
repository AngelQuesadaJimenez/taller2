"use client";

import { useEffect, useRef, useState } from "react";
import { GoogleReviewsSummary, type VerifiedGoogleRating } from "@/components/GoogleReviewsSummary";
import { GlassButton } from "@/components/ui/Button";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { GlassSection } from "@/components/ui/GlassSection";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { usePreferences } from "@/components/Preferences";
import { businessLocation, reviewPlaceId } from "@/data/business.config";

export function GoogleReviews({ summary }: { summary?: VerifiedGoogleRating }) {
  const { t, locale } = usePreferences();
  const [liveSummary, setLiveSummary] = useState<VerifiedGoogleRating>();
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (summary || process.env.NEXT_PUBLIC_GOOGLE_RATING_ENABLED !== "true" || !panel.current) return;
    const controller = new AbortController();
    const load = async () => {
      try {
        const response = await fetch("/api/google-rating", { signal: controller.signal });
        if (response.ok && response.headers.get("content-type")?.includes("application/json")) {
          const value = await response.json();
          if (!controller.signal.aborted) setLiveSummary(value ?? undefined);
        }
      } catch { /* Keep the two Google links available. */ }
    };
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver((entries) => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer?.disconnect();
        void load();
      }
    }, { rootMargin: "200px" });
    if (observer) observer.observe(panel.current);
    else void load();
    return () => { observer?.disconnect(); controller.abort(); };
  }, [summary]);
  const profileQuery = new URLSearchParams({ api: "1", query: businessLocation.name, query_place_id: reviewPlaceId });
  return (
    <GlassSection id="resenas" className="wrap reviews-section" aria-labelledby="resenas-titulo">
      <GlassPanel className="reviews-panel">
        <SectionHeading id="resenas-titulo" title={t.reviews.title} description={t.reviews.description} />
        <div ref={panel} className="review-summary-slot"><GoogleReviewsSummary summary={summary ?? liveSummary} locale={locale} /></div>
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
