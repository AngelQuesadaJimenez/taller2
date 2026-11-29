"use client";

import { useRef, useState } from "react";
import { preload } from "react-dom";
import { usePreferences } from "@/components/Preferences";
import { AutomotivePhoto } from "@/components/ui/AutomotivePhoto";
import { heroPhotos } from "@/data/photos";

const heroSizes = "(max-width: 879px) min(94vw, 600px), (max-width: 1280px) 49vw, 600px";

export function HeroGallery() {
  const firstPhoto = heroPhotos[0].asset;
  if (firstPhoto.avifSrcSet) {
    preload(firstPhoto.src, {
      as: "image", type: "image/avif", imageSrcSet: firstPhoto.avifSrcSet,
      imageSizes: heroSizes, fetchPriority: "high",
    });
  }
  const { t } = usePreferences();
  const copy = t.home.hero.gallery;
  const [{ index, previous }, setSlide] = useState({ index: 0, previous: -1 });

  const touchStart = useRef<{ x: number; y: number } | null>(null);

  function selectPhoto(next: number) {
    setSlide((slide) => slide.index === next ? slide : { previous: slide.index, index: next });
  }

  function relativePhoto(step: number, from = index) {
    return (from + step + heroPhotos.length) % heroPhotos.length;
  }

  const title = copy.categories[heroPhotos[index].category];

  return (
    <figure className="hero-visual" aria-label={copy.label}>
      <div className="hero-gallery-stage"
        onTouchStart={(event) => {
          const point = event.touches[0];
          touchStart.current = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
        }}
        onTouchCancel={() => { touchStart.current = null; }}
        onTouchEnd={(event) => {
          const start = touchStart.current;
          touchStart.current = null;
          if (!start || event.touches.length) return;
          const dx = event.changedTouches[0].clientX - start.x;
          const dy = event.changedTouches[0].clientY - start.y;
          if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.4) selectPhoto(relativePhoto(dx < 0 ? 1 : -1));
        }}>
        {[previous, index].filter((slide) => slide >= 0).map((slide) => {
          const { asset, category } = heroPhotos[slide];
          const outgoing = slide === previous;
          return (
            <div key={asset.src} className="hero-gallery-slide" aria-hidden={outgoing}>
              <AutomotivePhoto photo={{ ...asset, alt: copy.categories[category] }}
                sizes={heroSizes} priority={previous === -1} />
            </div>
          );
        })}
      </div>
      <figcaption className="hero-gallery-caption">
        <div aria-live="polite" aria-atomic="true">
          <strong>{title}</strong>
          <p>{copy.descriptions[heroPhotos[index].category]}</p>
        </div>
        <div className="hero-gallery-dots" role="group" aria-label={copy.label}>
          {heroPhotos.map(({ asset, category }, slide) => (
            <button key={asset.src} type="button" aria-current={slide === index ? "true" : undefined}
              aria-label={copy.showPhoto + " " + (slide + 1) + " · " + copy.categories[category]}
              onClick={() => selectPhoto(slide)}
              onKeyDown={(event) => {
                if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                event.preventDefault();
                const next = relativePhoto(event.key === "ArrowRight" ? 1 : -1, slide);
                event.currentTarget.parentElement?.querySelectorAll("button")[next]?.focus();
                selectPhoto(next);
              }} />
          ))}
        </div>
      </figcaption>
    </figure>
  );
}
