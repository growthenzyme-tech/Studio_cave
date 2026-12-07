"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { SERVICE_CATEGORIES } from "@/data/services";

/**
 * Luxury sharp-rectangular expanding gallery showcase styled in Hero's
 * sky-mist, warm limestone, apricot horizon, and deep charcoal palette.
 *
 * One active architectural discipline expands horizontally across crisp
 * square edges with 4K photography, muted champagne-gold hairlines, and an
 * inline Show More / Show Less drawer, while inactive panels rest as
 * vertical labeled gallery slices.
 */
export default function Services() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [expandedSubSlug, setExpandedSubSlug] = useState<string | null>(null);

  useEffect(() => {
    const setServiceFromHash = (hash: string) => {
      const slug = hash.slice(1).replace(/^service-/, "");
      const idx = SERVICE_CATEGORIES.findIndex((service) => service.slug === slug);
      if (idx < 0) return;

      setActiveIndex(idx);
      setExpandedSubSlug(null);
    };
    const syncServiceFromHash = () => setServiceFromHash(window.location.hash);
    const onServiceLinkClick = (event: MouseEvent) => {
      const link = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>(
        'a[href*="#service-"]'
      );
      if (!link) return;
      setServiceFromHash(new URL(link.href, window.location.href).hash);
    };

    syncServiceFromHash();
    window.addEventListener("hashchange", syncServiceFromHash);
    document.addEventListener("click", onServiceLinkClick);
    return () => {
      window.removeEventListener("hashchange", syncServiceFromHash);
      document.removeEventListener("click", onServiceLinkClick);
    };
  }, []);

  const selectCard = (idx: number, slug: string) => {
    setActiveIndex(idx);
    if (expandedSubSlug && expandedSubSlug !== slug) {
      setExpandedSubSlug(null);
    }
  };

  const toggleSubServices = (slug: string) => {
    setExpandedSubSlug((prev) => (prev === slug ? null : slug));
  };

  return (
    <section
      id="services"
      className="relative z-40 w-full scroll-mt-16 bg-nude text-[#171815] md:scroll-mt-20"
    >
      <div className="w-full px-4 pb-12 pt-6 sm:px-8 sm:pb-14 sm:pt-8 md:px-12 md:pb-20 md:pt-8 lg:px-16 lg:pb-24 lg:pt-10">
        {/* Editorial monograph section header */}
        <div className="mb-8 flex flex-col gap-3.5 border-b border-[#171815]/15 pb-6 sm:mb-10 sm:gap-5 sm:pb-8 md:mb-12">
          <p className="font-[family-name:var(--font-playfair)] text-2xl sm:text-[1.75rem] md:text-3xl font-normal uppercase tracking-[0.06em] text-[#191919] md:pb-1.5">
            OUR SERVICES
          </p>
        </div>

        {/* Sharp rectangular expanding gallery on md+, vertical strips on mobile */}
        <div className="flex w-full flex-col gap-3 md:min-h-[600px] md:flex-row md:items-stretch md:gap-3.5 lg:min-h-[660px]">
          {SERVICE_CATEGORIES.map((service, idx) => {
            const isActive = activeIndex === idx;
            const isSubOpen = isActive && expandedSubSlug === service.slug;

            return (
              <article
                key={service.slug}
                id={`service-${service.slug}`}
                className={`scroll-mt-20 group relative overflow-hidden rounded-none border transition-[flex,width,height,border-color,box-shadow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${isActive
                  ? "min-h-[450px] flex-1 border-[#B4A08C]/40 bg-[#171815] shadow-[0_32px_72px_-28px_rgba(101,80,62,0.45)] md:min-h-[600px] md:min-w-0 md:flex-[1_1_auto] lg:min-h-[660px]"
                  : "h-[84px] w-full cursor-pointer border-[#B4A08C]/35 bg-[#171815] shadow-[0_14px_34px_-22px_rgba(101,80,62,0.4)] hover:border-[#E8DED0]/70 hover:shadow-[0_22px_48px_-20px_rgba(101,80,62,0.5)] md:h-auto md:min-h-[600px] md:w-[84px] md:flex-[0_0_84px] lg:min-h-[660px] lg:w-[104px] lg:flex-[0_0_104px]"
                  }`}
                onClick={() => {
                  if (!isActive) selectCard(idx, service.slug);
                }}
              >
                {/* Full-bleed 4K architectural photograph inside sharp rectangular frame */}
                <Image
                  src={service.image}
                  alt={service.imageAlt}
                  fill
                  priority={isActive}
                  unoptimized
                  sizes="100vw"
                  className={`object-cover transition-transform duration-700 ease-out ${isActive
                    ? "scale-100"
                    : "scale-[1.03] group-hover:scale-[1.06]"
                    }`}
                />

                {/* Whisper-thin inner perimeter architectural highlight */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[5] border border-white/15"
                />

                {/* Light bottom-only scrim preserving full 4K clarity and true colors */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${isActive
                    ? isSubOpen
                      ? "bg-[linear-gradient(180deg,transparent_0%,transparent_28%,rgba(23,24,21,0.48)_68%,rgba(23,24,21,0.82)_100%)]"
                      : "bg-[linear-gradient(180deg,transparent_0%,transparent_50%,rgba(23,24,21,0.28)_72%,rgba(23,24,21,0.78)_100%)]"
                    : "bg-gradient-to-r from-[#171815]/68 via-[#171815]/24 to-transparent md:bg-gradient-to-t md:from-[#171815]/68 md:via-[#171815]/14 md:to-transparent"
                    }`}
                />

                {/* COLLAPSED GALLERY SLICE OVERLAY (vertical discipline title on desktop, horizontal title on mobile) */}
                {!isActive && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      selectCard(idx, service.slug);
                    }}
                    aria-label={`Select ${service.title}`}
                    className="relative z-10 flex h-full w-full cursor-pointer items-center justify-start px-5 md:flex-col md:justify-end md:px-0 md:pb-8"
                  >
                    <span className="hidden items-center gap-3 md:flex md:flex-col">
                      <span className="whitespace-nowrap [writing-mode:vertical-rl] rotate-180 text-lg font-bold uppercase tracking-[0.16em] text-[#F8F5EF]/92 transition-colors duration-300 group-hover:text-[#E8DED0] lg:text-xl xl:text-[22px]">
                        {service.title}
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-5 w-px bg-[#E8DED0]/75 transition-all duration-300 group-hover:h-8 group-hover:bg-[#E8DED0]"
                      />
                    </span>

                    <span className="flex items-center gap-3 md:hidden">
                      <span
                        aria-hidden="true"
                        className="h-px w-4 bg-[#E8DED0]/75 transition-all duration-300 group-hover:w-6 group-hover:bg-[#E8DED0]"
                      />
                      <span className="text-xl font-bold uppercase tracking-[0.06em] text-[#F8F5EF] drop-shadow-[0_2px_10px_rgba(101,80,62,0.65)] sm:text-2xl">
                        {service.title}
                      </span>
                    </span>
                  </button>
                )}

                {/* ACTIVE EXPANDED MONOGRAPH CONTENT */}
                {isActive && (
                  <div
                    className={`relative z-10 flex h-full w-full flex-col justify-end p-5 sm:p-7 lg:p-10 ${isSubOpen ? "pb-0" : ""}`}
                  >
                    <div className="w-full pt-8">
                      {/* Header bar: Title/Description + Show More/Show Less */}
                      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                        <div className="min-w-0 max-w-2xl">
                          <h3 className="text-[1.9rem] font-bold uppercase leading-[1.02] tracking-[-0.03em] text-[#F8F5EF] drop-shadow-[0_2px_12px_rgba(101,80,62,0.55)] sm:text-4xl md:text-[#F8F5EF] md:drop-shadow-none lg:text-[2.75rem] xl:text-[3.15rem]">
                            {service.title}
                          </h3>
                          <p
                            style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
                            className={`mt-2.5 text-[1.25rem] font-medium leading-[32px] text-[#F8F5EF]/88 ${isSubOpen ? "" : "line-clamp-2"
                              }`}
                          >
                            {service.description}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSubServices(service.slug);
                          }}
                          aria-expanded={isSubOpen}
                          aria-controls={`workflow-${service.slug}`}
                          className={`group/btn relative shrink-0 cursor-pointer self-start overflow-hidden rounded-none border px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] backdrop-blur-md transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:self-end ${isSubOpen
                            ? "border-[#E8DED0] bg-[#F8F5EF] text-[#65503E] hover:bg-[#E8DED0]"
                            : "border-[#F8F5EF]/50 bg-[#65503E]/40 text-[#F8F5EF] hover:border-[#F8F5EF] hover:bg-[#F8F5EF] hover:text-[#65503E]"
                            }`}
                        >
                          {!isSubOpen && (
                            <span
                              aria-hidden="true"
                              className="absolute inset-0 z-0 origin-bottom scale-y-0 bg-[#F8F5EF] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/btn:scale-y-100"
                            />
                          )}
                          <span className="relative z-10">
                            {isSubOpen ? "Show Less" : "Show More"}
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* SERVICE WORKFLOW — INSIDE THE ACTIVE CARD, REVEALED BY SHOW MORE */}
                    <div
                      id={`workflow-${service.slug}`}
                      className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isSubOpen
                          ? "-mx-5 mt-7 grid-rows-[1fr] opacity-100 sm:-mx-7 lg:-mx-10"
                          : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="min-h-0 overflow-hidden">
                        <div className="bg-ivory pb-6 pt-6 shadow-[0_-20px_48px_-32px_rgba(101,80,62,0.55)]">
                          <div className="overflow-x-auto">
                            <ol
                              key={`${service.slug}-${isSubOpen}`}
                              className="flex w-full min-w-0 -translate-x-2 sm:-translate-x-3"
                            >
                              {service.workflow.map((stage, idx) => {
                                const number = String(idx + 1).padStart(2, "0");

                                return (
                                  <li
                                    key={stage}
                                    style={{ animationDelay: `${idx * 80}ms` }}
                                    className="stage-reveal relative flex min-w-0 flex-1 basis-0 flex-col justify-between overflow-hidden px-3 pb-5 pt-4 sm:px-4 sm:pb-6 sm:pt-5"
                                  >
                                    {/* Oversized ghost number (OurProcess-style) */}
                                    <span
                                      aria-hidden="true"
                                      className="pointer-events-none absolute right-0 top-1 select-none text-[72px] font-black leading-none tracking-[-0.06em] text-[#B4A08C]/60 sm:top-1 sm:text-[84px]"
                                    >
                                      {number}
                                    </span>

                                    <h3 className="relative z-10 mt-auto ml-1 pt-10 text-[0.9rem] font-bold uppercase leading-[1.12] tracking-[-0.05em] text-[#171815] break-words sm:ml-2 sm:pt-12 sm:text-[0.95rem]">
                                      {(() => {
                                        const words = stage.split(" ");
                                        const mid = Math.ceil(words.length / 2);
                                        return (
                                          <>
                                            <span className="block">
                                              {words.slice(0, mid).join(" ")}
                                            </span>
                                            <span className="block">
                                              {words.slice(mid).join(" ")}
                                            </span>
                                          </>
                                        );
                                      })()}
                                    </h3>
                                  </li>
                                );
                              })}
                            </ol>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
