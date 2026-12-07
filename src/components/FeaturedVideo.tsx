"use client";

import { useEffect, useMemo, useRef } from "react";
import { preconnect } from "react-dom";
import { FEATURED_VIDEO, extractYouTubeVideoId } from "@/data/featuredVideo";

/**
 * Featured Films showcase: three YouTube embeds in one horizontal row on
 * desktop, stacked responsively on smaller screens. Separate from About,
 * which keeps a single film beside the company description.
 *
 * Uses lazy iframe loading (`loading="lazy"`) paired with proximity `preconnect`
 * warming so the standard YouTube player renders with its native preview
 * thumbnail, play/pause controls, and fullscreen button without auto-playing
 * with sound or using custom click-to-connect banners.
 */
export default function FeaturedVideo() {
  const sectionRef = useRef<HTMLElement>(null);
  const warmedRef = useRef(false);

  const films = useMemo(() => {
    const list =
      FEATURED_VIDEO.films?.length > 0
        ? FEATURED_VIDEO.films
        : [{ youtubeUrl: FEATURED_VIDEO.youtubeUrl, title: FEATURED_VIDEO.title }];

    return list.map((film) => {
      const videoId = extractYouTubeVideoId(film.youtubeUrl);
      return {
        ...film,
        embedUrl: videoId
          ? `https://www.youtube.com/embed/${videoId}?controls=1&fs=1&rel=0&playsinline=1`
          : null,
      };
    });
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!warmedRef.current && entries.some((entry) => entry.isIntersecting)) {
          warmedRef.current = true;
          preconnect("https://www.youtube.com");
          preconnect("https://s.ytimg.com");
          preconnect("https://i.ytimg.com");
          preconnect("https://www.google.com");
          observer.disconnect();
        }
      },
      { rootMargin: "700px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="featured-film"
      aria-label="Featured Architectural Films"
      className="relative z-40 w-full scroll-mt-16 bg-sand text-[#171815] md:scroll-mt-20"
    >
      <div className="w-full px-4 py-6 sm:px-8 sm:py-8 md:px-12 md:py-8 lg:px-16 lg:pb-10 lg:pt-8">
        {/* Editorial monograph header */}
        <div className="mb-8 flex flex-col gap-3.5 border-b border-[#171815]/14 pb-6 sm:mb-10 sm:gap-5 sm:pb-8 md:mb-12">
          <p className="font-[family-name:var(--font-playfair)] text-2xl sm:text-[1.75rem] md:text-3xl font-normal uppercase tracking-[0.06em] text-[#191919] md:pb-1.5">
            {FEATURED_VIDEO.eyebrow}
          </p>
        </div>

        {/* Three films: stacked → 2-col → 3-col row on desktop */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6">
          {films.map((film, index) => (
            <div
              key={`${film.title}-${index}`}
              className="relative aspect-[4/3] w-full overflow-hidden rounded-none bg-nude shadow-[0_32px_80px_-28px_rgba(101,80,62,0.28)] sm:aspect-[16/10] lg:aspect-[4/3]"
            >
              {film.embedUrl ? (
                <iframe
                  src={film.embedUrl}
                  title={film.title}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center px-6 text-center text-sm text-white/70">
                  Video unavailable
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
