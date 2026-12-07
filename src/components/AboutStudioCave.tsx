"use client";

import { useMemo } from "react";
import {
  FEATURED_VIDEO,
  extractYouTubeVideoId,
} from "@/data/featuredVideo";

/**
 * Clean two-column About section: YouTube film on the left,
 * "ABOUT US" + short company description on the right.
 * Stacks vertically on mobile (video first, then text).
 */
export default function AboutStudioCave() {
  const videoId = useMemo(
    () => extractYouTubeVideoId(FEATURED_VIDEO.youtubeUrl),
    []
  );

  const embedUrl = videoId
    ? `https://www.youtube.com/embed/${videoId}?controls=1&fs=1&rel=0&playsinline=1`
    : null;

  return (
    <section
      id="about"
      aria-label="About Studio Cave"
      className="relative z-40 w-full scroll-mt-16 bg-ivory text-[#171815] md:scroll-mt-20"
    >
      <div className="w-full px-4 pt-2 pb-6 sm:px-8 sm:pt-3 sm:pb-8 md:px-12 md:pt-3 md:pb-8 lg:px-16 lg:pb-10 lg:pt-4">
        {/* Two-column: video left, heading + description right */}
        <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-[1.35fr_1fr] md:gap-6 lg:grid-cols-[1.5fr_1fr] lg:gap-10">
          {/* LEFT — YouTube video */}
          <div className="relative aspect-video min-h-[240px] w-full overflow-hidden bg-nude shadow-[0_32px_80px_-28px_rgba(101,80,62,0.28)] sm:min-h-[320px] md:min-h-[360px] lg:min-h-[420px]">
            {embedUrl ? (
              <iframe
                src={embedUrl}
                title={FEATURED_VIDEO.title}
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

          {/* RIGHT — ABOUT US + short description */}
          <div className="flex flex-col justify-start">
            <div className="mb-4 flex flex-col gap-2 border-b border-[#171815]/14 pb-3 sm:mb-5 sm:pb-4">
              <p className="font-[family-name:var(--font-playfair)] text-2xl sm:text-[1.75rem] md:text-3xl font-normal uppercase tracking-[0.06em] text-[#191919]">
                ABOUT US
              </p>
            </div>

            <p
              style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
              className="text-justify text-[1.0625rem] font-medium leading-[1.7] text-[#171815] sm:text-[1.125rem] sm:leading-[1.75] md:text-[1.25rem] md:leading-[32px]"
            >
              Studio Cave is an architecture, interior design, construction, and
              turnkey practice — guided by aesthetics, functionality, context,
              and disciplined execution from concept to handover. We work
              closely with each client to understand how they live, work, and
              move through a space, then translate that brief into clear plans,
              thoughtful materials, and details that hold up over time.
            </p>

            <p
              style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
              className="mt-4 text-justify text-[1.0625rem] font-medium leading-[1.7] text-taupe sm:text-[1.125rem] sm:leading-[1.75] md:text-[1.25rem] md:leading-[32px]"
            >
              The result is architecture that feels considered, honest, and
              built to last — spaces our clients are proud to live in and work
              in for years to come.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
