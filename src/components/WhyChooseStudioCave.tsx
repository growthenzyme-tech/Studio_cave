"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { STUDIO_STRENGTHS, WHY_CHOOSE_CONTENT } from "@/data/whyChoose";

/**
 * Editorial "Why Choose Studio Cave" section featuring a right-aligned display
 * header, full-width architectural backdrop plate, and overlapping black card
 * showcasing Studio Cave's five core strengths.
 */
export default function WhyChooseStudioCave() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion || typeof IntersectionObserver === "undefined") {
      const frame = requestAnimationFrame(() => setInView(true));
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.14 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="why-choose"
      aria-label={WHY_CHOOSE_CONTENT.heading}
      className="relative z-40 w-full scroll-mt-16 overflow-x-clip bg-[#f6f4ef] pb-20 font-sans text-[#171815] sm:pb-24 md:scroll-mt-20 lg:pb-28"
    >
      {/* 1. TOP HEADING AREA */}
      <div className="w-full px-4 pb-8 pt-14 sm:px-8 sm:pb-10 sm:pt-20 md:px-12 md:pb-12 md:pt-24 lg:px-16 lg:pb-14 lg:pt-28">
        <div
          className={`flex flex-col gap-3.5 border-b border-[#171815]/14 pb-6 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:gap-5 sm:pb-8 md:flex-row md:items-end md:justify-between md:gap-10 ${inView ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
            }`}
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#151717] md:pb-1.5">
            Why Choose Us
          </p>

          <h2
            style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
            className="ml-auto max-w-2xl text-right text-[1.75rem] font-semibold leading-[1.05] tracking-[-0.04em] text-[#171815] sm:text-4xl md:text-[3.35rem] md:leading-[56.28px] md:tracking-[-2.144px]"
          >
            Why Choose{" "}
            <span className="text-[#78858A] sm:block">Studio Cave</span>
          </h2>
        </div>
      </div>

      {/* 2. LARGE FULL-WIDTH IMAGE BACKDROP */}
      <div className="relative h-[260px] w-full overflow-hidden bg-[#e8e3d9] sm:h-[340px] md:h-[420px] lg:h-[490px]">
        <div
          className={`relative h-full w-full origin-[50%_70%] transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
            inView ? "scale-100" : "scale-[1.03]"
          }`}
        >
          <Image
            src={WHY_CHOOSE_CONTENT.backdropImage.src}
            alt={WHY_CHOOSE_CONTENT.backdropImage.alt}
            fill
            unoptimized
            sizes="100vw"
            className="object-cover object-[52%_68%] sepia-[0.22] saturate-[1.18] contrast-[1.03]"
          />
        </div>

        {/* Warm golden-hour architectural wash + subtle edge scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#d49b42]/16 mix-blend-soft-light"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#e6bc70]/16 via-[#c89643]/10 to-black/22"
        />
      </div>

      {/* 3. FLOATING WHITE CONTENT CARD OVERLAPPING IMAGE (~40% on desktop) */}
      <div className="relative z-10 mx-auto -mt-10 w-[92%] sm:-mt-20 md:-mt-40 md:w-[90%] lg:-mt-48 lg:w-[89%]">
        <div
          className={`rounded-[2px] border border-[#171815]/8 bg-white px-5 py-8 shadow-[0_28px_72px_-32px_rgba(23,24,21,0.14)] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-8 sm:py-10 md:px-10 md:py-12 lg:px-14 lg:py-14 ${
            inView ? "translate-y-0 opacity-100" : "translate-y-[60px] opacity-0"
          }`}
        >
          {/* 4, 5 & 6. FIVE STUDIO CAVE STRENGTHS WITH INTEGRATED IMAGE ACCENTS */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-x-8 md:gap-y-10 xl:grid-cols-5 xl:gap-6">
            {STUDIO_STRENGTHS.map((item, idx) => (
              <article
                key={item.index}
                style={{
                  transitionDelay: inView ? `${120 + idx * 85}ms` : "0ms",
                }}
                className={`group flex flex-col items-center justify-start text-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  inView
                    ? "translate-y-0 opacity-100"
                    : "translate-y-4 opacity-0"
                }`}
              >
                {item.thumbnail && (
                  <div className="relative mx-auto mb-5 aspect-[3/2] w-full max-w-[260px] overflow-hidden rounded-[1px] bg-[#f3efe7] xl:max-w-full">
                    <Image
                      src={item.thumbnail.src}
                      alt={item.thumbnail.alt}
                      fill
                      unoptimized
                      sizes="(max-width: 768px) 75vw, (max-width: 1280px) 320px, 260px"
                      className="object-cover opacity-90 transition-all duration-500 ease-out group-hover:scale-[1.05] group-hover:opacity-100"
                    />
                  </div>
                )}

                <h3 className="text-center text-[1.25rem] font-medium leading-[1.25] tracking-[-0.02em] text-[#171815]/90 transition-colors duration-300 group-hover:text-black sm:text-[1.35rem] xl:text-[1.2rem] 2xl:text-[1.35rem]">
                  {item.title}
                </h3>
              </article>
            ))}
          </div>

          {/* 7. CENTERED SUPPORTING STATEMENT */}
          <div className="mt-10 border-t border-[#171815]/10 pt-8 lg:mt-12 lg:pt-10">
            <p className="mx-auto max-w-3xl text-center text-[15px] font-medium leading-[1.68] sm:text-[17px]">
              <span className="text-[#171815]">
                {WHY_CHOOSE_CONTENT.supportingStatementLead}
              </span>
              <span className="text-[#78858A]">
                {WHY_CHOOSE_CONTENT.supportingStatementAccent}
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
