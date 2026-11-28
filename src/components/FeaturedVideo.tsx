"use client";

import { useEffect, useMemo, useRef } from "react";
import { preconnect } from "react-dom";
import { FEATURED_VIDEO, extractYouTubeVideoId } from "@/data/featuredVideo";

/**
 * Native embedded YouTube showcase directly following the Services section.
 *
 * Uses lazy iframe loading (`loading="lazy"`) paired with proximity `preconnect`
 * warming so the standard YouTube player renders with its native preview
 * thumbnail, play/pause controls, and fullscreen button without auto-playing
 * with sound or using custom click-to-connect banners.
 */
export default function FeaturedVideo() {
  const sectionRef = useRef<HTMLElement>(null);
  const warmedRef = useRef(false);

  const videoId = useMemo(
    () => extractYouTubeVideoId(FEATURED_VIDEO.youtubeUrl),
    []
  );

  const embedUrl = videoId
    ? `https://www.youtube.com/embed/${videoId}?controls=1&fs=1&rel=0&playsinline=1`
    : null;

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
      aria-label="Featured Architectural Film"
      className="relative z-40 w-full scroll-mt-16 bg-transparent text-[#171815] md:scroll-mt-20"
    >
      <div className="w-full px-4 pb-20 pt-10 sm:px-8 md:px-12 md:pb-28 md:pt-12 lg:px-16 lg:pb-36 lg:pt-14">
        {/* Editorial monograph header matching Hero & Services light palette */}
        <div className="mb-10 border-b border-[#171815]/14 pb-8 md:mb-12">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 pb-4">
              <span aria-hidden="true" className="h-px w-8 bg-[#171815]/45" />
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#151717]">
                {FEATURED_VIDEO.eyebrow}
              </p>
            </div>

            <h2 className="text-3xl font-semibold leading-[1.05] tracking-[-0.04em] text-[#171815] sm:text-4xl md:text-5xl lg:text-[3.35rem]">
              {FEATURED_VIDEO.titleAccent &&
              FEATURED_VIDEO.title.endsWith(FEATURED_VIDEO.titleAccent) ? (
                <>
                  {FEATURED_VIDEO.title.slice(
                    0,
                    -FEATURED_VIDEO.titleAccent.length
                  )}
                  <span className="text-[#151717]">
                    {FEATURED_VIDEO.titleAccent}
                  </span>
                </>
              ) : (
                FEATURED_VIDEO.title
              )}
            </h2>
          </div>
        </div>

        {/* Clean borderless responsive 16:9 YouTube embed */}
        <div className="relative aspect-video w-full overflow-hidden rounded-none bg-[#11120f] shadow-[0_32px_80px_-28px_rgba(23,24,21,0.34)]">
          {embedUrl && (
            <iframe
              src={embedUrl}
              title={FEATURED_VIDEO.title}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              className="h-full w-full border-0"
            />
          )}
        </div>
      </div>
    </section>
  );
}
