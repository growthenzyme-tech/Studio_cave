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
  const [previewSubIdx, setPreviewSubIdx] = useState<number | null>(null);

  useEffect(() => {
    const setServiceFromHash = (hash: string) => {
      const slug = hash.slice(1).replace(/^service-/, "");
      const idx = SERVICE_CATEGORIES.findIndex((service) => service.slug === slug);
      if (idx < 0) return;

      setActiveIndex(idx);
      setExpandedSubSlug(null);
      setPreviewSubIdx(null);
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
    setPreviewSubIdx(null);
    if (expandedSubSlug && expandedSubSlug !== slug) {
      setExpandedSubSlug(null);
    }
  };

  const toggleSubServices = (slug: string) => {
    setPreviewSubIdx(null);
    setExpandedSubSlug((prev) => (prev === slug ? null : slug));
  };

  return (
    <section
      id="services"
      className="relative z-40 w-full scroll-mt-16 bg-black text-[#f5f3ee] md:scroll-mt-20"
    >
      <div className="w-full px-4 pb-12 pt-14 sm:px-8 sm:pb-14 sm:pt-20 md:px-12 md:pb-20 md:pt-24 lg:px-16 lg:pb-24 lg:pt-28">
        {/* Editorial monograph section header */}
        <div className="mb-8 flex flex-col gap-3.5 border-b border-white/15 pb-6 sm:mb-10 sm:gap-5 sm:pb-8 md:mb-12 md:flex-row md:items-end md:justify-between md:gap-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#f5f3ee]/85 md:pb-1.5">
            OUR SERVICES
          </p>

          <h2 className="ml-auto max-w-2xl text-right text-[1.75rem] font-bold leading-[1.06] tracking-[-0.04em] text-white sm:text-4xl md:text-5xl lg:text-[3.35rem]">
            Spaces Designed{" "}
            <span className="text-[#8a9499] sm:block">With Purpose.</span>
          </h2>
        </div>

        {/* Sharp rectangular expanding gallery on md+, vertical strips on mobile */}
        <div className="flex w-full flex-col gap-3 md:min-h-[600px] md:flex-row md:items-stretch md:gap-3.5 lg:min-h-[660px]">
          {SERVICE_CATEGORIES.map((service, idx) => {
            const isActive = activeIndex === idx;
            const isSubOpen = isActive && expandedSubSlug === service.slug;

            const activeSub =
              isSubOpen && previewSubIdx !== null
                ? service.subServices[previewSubIdx]
                : null;
            const displayImage = activeSub ? activeSub.image : service.image;
            const displayAlt = activeSub ? activeSub.imageAlt : service.imageAlt;

            return (
              <article
                key={service.slug}
                id={`service-${service.slug}`}
                className={`scroll-mt-20 group relative overflow-hidden rounded-none border transition-[flex,width,height,border-color,box-shadow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${isActive
                  ? "min-h-[450px] flex-1 border-white/20 bg-[#171815] shadow-[0_32px_72px_-28px_rgba(0,0,0,0.85)] md:min-h-[600px] md:min-w-0 md:flex-[1_1_auto] lg:min-h-[660px]"
                  : "h-[84px] w-full cursor-pointer border-white/16 bg-[#171815] shadow-[0_14px_34px_-22px_rgba(0,0,0,0.65)] hover:border-[#e2c99b]/65 hover:shadow-[0_22px_48px_-20px_rgba(0,0,0,0.85)] md:h-auto md:min-h-[600px] md:w-[84px] md:flex-[0_0_84px] lg:min-h-[660px] lg:w-[104px] lg:flex-[0_0_104px]"
                  }`}
                onClick={() => {
                  if (!isActive) selectCard(idx, service.slug);
                }}
                onMouseLeave={() => {
                  if (isSubOpen) setPreviewSubIdx(null);
                }}
              >
                {/* Full-bleed 4K architectural photograph inside sharp rectangular frame */}
                <Image
                  src={displayImage}
                  alt={displayAlt}
                  fill
                  priority={isActive}
                  unoptimized
                  sizes="100vw"
                  className={`object-cover transition-all duration-700 ease-out ${isActive
                    ? "scale-100 saturate-[0.96]"
                    : "scale-[1.04] saturate-[0.82] brightness-[0.92] group-hover:scale-[1.08] group-hover:saturate-100 group-hover:brightness-100"
                    }`}
                />

                {/* Whisper-thin inner perimeter architectural highlight */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[5] border border-white/15"
                />

                {/* Smooth editorial vignette preserving bright top 4K clarity */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${isActive
                    ? isSubOpen
                      ? "bg-gradient-to-t from-[#171815]/95 via-[#171815]/75 to-[#171815]/25 md:from-[#171815]/92 md:via-[#171815]/68 md:to-[#171815]/18"
                      : "bg-[linear-gradient(180deg,rgba(23,24,21,0.36)_0%,rgba(23,24,21,0.08)_26%,rgba(23,24,21,0.36)_56%,rgba(23,24,21,0.92)_100%)] md:bg-[linear-gradient(180deg,rgba(23,24,21,0.28)_0%,rgba(23,24,21,0.02)_26%,rgba(23,24,21,0.18)_58%,rgba(23,24,21,0.86)_100%)]"
                    : "bg-gradient-to-r from-[#171815]/88 via-[#171815]/68 to-[#171815]/42 md:bg-gradient-to-t md:from-[#171815]/82 md:via-[#171815]/28 md:to-[#171815]/14"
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
                      <span className="whitespace-nowrap [writing-mode:vertical-rl] rotate-180 text-lg font-bold uppercase tracking-[0.16em] text-[#f5f3ee]/88 transition-colors duration-300 group-hover:text-[#e2c99b] lg:text-xl xl:text-[22px]">
                        {service.title}
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-5 w-px bg-[#e2c99b]/70 transition-all duration-300 group-hover:h-8 group-hover:bg-[#e2c99b]"
                      />
                    </span>

                    <span className="flex items-center gap-3 md:hidden">
                      <span
                        aria-hidden="true"
                        className="h-px w-4 bg-[#e2c99b]/70 transition-all duration-300 group-hover:w-6 group-hover:bg-[#e2c99b]"
                      />
                      <span className="text-xl font-bold uppercase tracking-[0.06em] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] sm:text-2xl">
                        {service.title}
                      </span>
                    </span>
                  </button>
                )}

                {/* ACTIVE EXPANDED MONOGRAPH CONTENT */}
                {isActive && (
                  <div className="relative z-10 flex h-full w-full flex-col justify-end p-5 sm:p-7 lg:p-10">
                    <div className="w-full pt-8">
                      {/* Header bar: Title/Description + Show More/Show Less */}
                      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                        <div className="min-w-0 max-w-2xl">
                          <h3 className="text-[1.9rem] font-bold uppercase leading-[1.02] tracking-[-0.03em] text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.55)] sm:text-4xl md:text-[#f5f3ee] md:drop-shadow-none lg:text-[2.75rem] xl:text-[3.15rem]">
                            {service.title}
                          </h3>
                          <p
                            style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
                            className={`mt-2.5 text-[1.25rem] font-medium leading-[32px] text-[#f5f3ee]/86 ${isSubOpen ? "" : "line-clamp-2"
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
                          aria-controls={`subservices-${service.slug}`}
                          className={`group/btn relative shrink-0 cursor-pointer self-start overflow-hidden rounded-none border px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] backdrop-blur-md transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:self-end ${isSubOpen
                            ? "border-[#e2c99b] bg-[#f5f3ee] text-[#171815] hover:bg-[#e2c99b]"
                            : "border-[#f5f3ee]/45 bg-[#171815]/32 text-[#f5f3ee] hover:border-[#f5f3ee] hover:text-[#171815]"
                            }`}
                        >
                          {!isSubOpen && (
                            <span
                              aria-hidden="true"
                              className="absolute inset-0 z-0 origin-bottom scale-y-0 bg-[#f5f3ee] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/btn:scale-y-100"
                            />
                          )}
                          <span className="relative z-10">
                            {isSubOpen ? "Show Less" : "Show More"}
                          </span>
                        </button>
                      </div>

                      {/* Inline Sub-Services Drawer */}
                      <div
                        id={`subservices-${service.slug}`}
                        inert={!isSubOpen}
                        aria-hidden={!isSubOpen}
                        style={{
                          maxHeight: isSubOpen ? "960px" : "0px",
                          opacity: isSubOpen ? 1 : 0,
                          transition:
                            "max-height 500ms cubic-bezier(0.22, 1, 0.36, 1), opacity 380ms ease-out",
                        }}
                        className="overflow-hidden"
                      >
                        <div className="mt-6 border-t border-[#f5f3ee]/18 pt-5">
                          <p className="mb-3.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#e2c99b]">
                            Included Disciplines
                          </p>

                          <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                            {service.subServices.map((sub, subIdx) => {
                              const isHovered =
                                isSubOpen && previewSubIdx === subIdx;

                              return (
                                <li key={sub.title}>
                                  <button
                                    type="button"
                                    onMouseEnter={() => setPreviewSubIdx(subIdx)}
                                    onFocus={() => setPreviewSubIdx(subIdx)}
                                    className={`flex h-full w-full cursor-pointer items-center gap-3 rounded-none border p-3.5 text-left transition-all duration-300 ${isHovered
                                      ? "border-[#e2c99b]/75 bg-[#171815]/84 text-[#f5f3ee]"
                                      : "border-[#f5f3ee]/16 bg-[#171815]/58 text-[#f5f3ee]/92 backdrop-blur-md hover:border-[#e2c99b]/55 hover:bg-[#171815]/76"
                                      }`}
                                  >
                                    <span
                                      aria-hidden="true"
                                      className={`h-1.5 w-1.5 shrink-0 rotate-45 transition-colors duration-300 ${isHovered
                                        ? "bg-[#e2c99b]"
                                        : "bg-[#e2c99b]/65"
                                        }`}
                                    />
                                    <span className="min-w-0 flex-1">
                                      <span className="block text-[15px] font-bold tracking-[0.02em] text-white leading-[1.3] md:font-semibold md:text-[#f5f3ee] lg:text-base">
                                        {sub.title}
                                      </span>
                                    </span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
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
