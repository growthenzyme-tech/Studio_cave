"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { STUDIO_CONTACT_INFO } from "@/data/contact";
import {
  FOOTER_CONTENT,
  FOOTER_LEGAL_LINKS,
  FOOTER_NAV_LINKS,
  FOOTER_SERVICE_LINKS,
  FOOTER_SOCIAL_LINKS,
} from "@/data/footer";

const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));

/**
 * Scroll-driven editorial Footer (`#111111`).
 */
export default function Footer() {
  const pathname = usePathname();
  const outerRef = useRef<HTMLElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const wordmarkRef = useRef<HTMLDivElement | null>(null);
  const resolveHref = (href: string) =>
    href.startsWith("#") && pathname !== "/" ? `/${href}` : href;

  useEffect(() => {
    const outer = outerRef.current;
    const sticky = stickyRef.current;
    const wordmark = wordmarkRef.current;
    if (!outer || !sticky || !wordmark) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) {
      wordmark.style.transform = "translate3d(0, 0, 0)";
      return;
    }

    let currentP = 0;
    let targetP = 0;
    let raf = 0;
    let lastTime = 0;

    const measure = () => {
      const rect = outer.getBoundingClientRect();
      const viewH = sticky.offsetHeight || window.innerHeight || 900;
      const totalRunway = Math.max(1, rect.height - viewH);
      targetP = clamp(-rect.top / totalRunway);
    };

    const applyTransform = (p: number) => {
      // Smooth continuous vertical arrival of the oversized wordmark tied directly to scroll
      const shiftY = (1 - p) * 18;
      wordmark.style.transform = `translate3d(0, ${shiftY.toFixed(2)}%, 0)`;
    };

    const tick = (now: number) => {
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60;
      lastTime = now;

      measure();
      const smooth = 1 - Math.exp(-10 * dt);
      currentP += (targetP - currentP) * smooth;
      applyTransform(currentP);

      if (Math.abs(targetP - currentP) > 0.001) {
        raf = requestAnimationFrame(tick);
      } else {
        applyTransform(targetP);
        currentP = targetP;
        raf = 0;
        lastTime = 0;
      }
    };

    const scheduleUpdate = () => {
      if (!raf) {
        raf = requestAnimationFrame(tick);
      }
    };

    measure();
    currentP = targetP;
    applyTransform(currentP);

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  return (
    <footer
      ref={outerRef}
      id="footer"
      aria-label="Studio Cave Footer"
      className="relative z-40 min-h-[130svh] w-full overflow-x-clip bg-[#111111] font-sans text-[#f5f3ee] md:min-h-[135svh]"
    >
      <div
        ref={stickyRef}
        className="sticky top-0 flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#111111] px-5 pb-5 pt-20 sm:px-10 sm:pb-6 sm:pt-24 md:px-14 lg:px-20 lg:pt-24"
      >
        {/* TOP & MIDDLE CONTENT AREA (always full opacity, uncovered top-to-bottom by scroll) */}
        <div className="w-full space-y-6 sm:space-y-8">
          {/* UPPER SPLIT: Brand Left | Navigation, Services & Social Right */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* LEFT: Studio Cave brand label + tagline + contact details */}
            <div className="lg:col-span-5">
              <div className="gentle-float inline-block">
                <p className="mb-3 text-[13px] font-semibold uppercase tracking-[0.26em] text-[#8a9499] sm:text-[15px]">
                  {FOOTER_CONTENT.brandName}
                </p>
                <p className="max-w-md text-sm font-normal leading-[1.65] text-white sm:text-[15px]">
                  {FOOTER_CONTENT.briefDescription}
                </p>
              </div>

              {/* Contact details directly under brand block */}
              <div className="mt-6 space-y-4 sm:mt-8">
                <div>
                  <p className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-[#8a9499]">
                    Head Office
                  </p>
                  <p className="mt-2 text-sm font-normal leading-[1.6] text-[#f5f3ee]/90 sm:text-[15px]">
                    {STUDIO_CONTACT_INFO.address.lines.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </p>
                </div>

                <div>
                  <p className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-[#8a9499]">
                    Email Us
                  </p>
                  <a
                    href={STUDIO_CONTACT_INFO.email.href}
                    className="mt-2 inline-block text-sm font-normal text-[#f5f3ee]/90 transition-opacity hover:opacity-65 sm:text-[15px]"
                  >
                    {STUDIO_CONTACT_INFO.email.display}
                  </a>
                </div>

                <div>
                  <p className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-[#8a9499]">
                    Call Us
                  </p>
                  <a
                    href={STUDIO_CONTACT_INFO.phone.href}
                    className="mt-2 inline-block text-sm font-normal text-[#f5f3ee]/90 transition-opacity hover:opacity-65 sm:text-[15px]"
                  >
                    {STUDIO_CONTACT_INFO.phone.display}
                  </a>
                </div>
              </div>
            </div>

            {/* RIGHT: Navigation, Services & Social Columns */}
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-6 lg:col-start-7 lg:gap-10">
              <nav aria-label="Footer navigation">
                <p className="mb-3.5 text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#8a9499]">
                  Navigation
                </p>
                <ul className="space-y-2.5 sm:space-y-3">
                  {FOOTER_NAV_LINKS.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={resolveHref(item.href)}
                        className="inline-block text-sm font-normal text-white transition-all duration-300 ease-out hover:translate-x-1.5 hover:text-white sm:text-[15px]"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>

              <nav aria-label="Footer services">
                <p className="mb-3.5 text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#8a9499]">
                  Services
                </p>
                <ul className="space-y-2.5 sm:space-y-3">
                  {FOOTER_SERVICE_LINKS.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={resolveHref(item.href)}
                        className="inline-block text-sm font-normal text-white transition-all duration-300 ease-out hover:translate-x-1.5 hover:text-white sm:text-[15px]"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>

              <div className="col-span-2 sm:col-span-1">
                <p className="mb-3.5 text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#8a9499]">
                  Social
                </p>
                <ul className="space-y-2.5 sm:space-y-3">
                  {FOOTER_SOCIAL_LINKS.map((item) => (
                    <li key={item.label}>
                      {item.external ? (
                        <a
                          href={resolveHref(item.href)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block text-sm font-normal text-white transition-all duration-300 ease-out hover:translate-x-1.5 hover:text-white sm:text-[15px]"
                        >
                          {item.label}
                        </a>
                      ) : (
                        <Link
                          href={resolveHref(item.href)}
                          className="inline-block text-sm font-normal text-white transition-all duration-300 ease-out hover:translate-x-1.5 hover:text-white sm:text-[15px]"
                        >
                          {item.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* LOWER PORTION: OVERSIZED STUDIO CAVE WORDMARK + SUBTLE LEGAL ROW */}
        <div className="mt-auto w-full pt-8">
          {/* Wordmark container: negative margins break out of padding; overflow-visible lets S & E bleed */}
          <div className="-mx-5 w-[calc(100%+2.5rem)] overflow-visible pt-2 sm:-mx-10 sm:w-[calc(100%+5rem)] md:-mx-14 md:w-[calc(100%+7rem)] lg:-mx-20 lg:w-[calc(100%+10rem)]">
            {/* Scroll-linked vertical settle */}
            <div
              ref={wordmarkRef}
              className="relative w-full will-change-transform"
              style={{ transform: "translate3d(0, 18%, 0)" }}
            >
              {/* Floating idle animation wrapper (decoupled from scroll ref) */}
              <div className="wordmark-float">
                <svg
                  aria-hidden="true"
                  viewBox="-55 0 1550 215"
                  className="block h-auto w-full select-none overflow-visible text-[#f5f3ee]"
                >
                  <defs>
                    {/* Lifts dark areas of the night photo so every letter (incl. E) stays visible */}
                    <filter id="footer-photo-lift" x="0%" y="0%" width="100%" height="100%">
                      <feComponentTransfer>
                        <feFuncR type="linear" slope="1.35" intercept="0.16" />
                        <feFuncG type="linear" slope="1.35" intercept="0.16" />
                        <feFuncB type="linear" slope="1.35" intercept="0.16" />
                      </feComponentTransfer>
                    </filter>

                    {/* Every letter is its own clipping shape */}
                    <clipPath id="footer-wordmark-letters">
                      <text
                        x="720"
                        y="202"
                        textAnchor="middle"
                        fontSize="258"
                        fontWeight={900}
                        letterSpacing="-0.05em"
                        textLength="1580"
                        lengthAdjust="spacingAndGlyphs"
                        style={{
                          fontFamily:
                            "var(--font-playfair), 'Playfair Display', var(--font-display), 'Archivo Black', serif",
                          fontWeight: 900,
                          fontVariationSettings: "'wght' 900",
                          letterSpacing: "-0.03em",
                        }}
                      >
                        {FOOTER_CONTENT.brandName}
                      </text>
                    </clipPath>
                  </defs>

                  {/* BOTTOM HALF: project image revealed inside every letter */}
                  <g clipPath="url(#footer-wordmark-letters)">
                    <image
                      href="/images/service/foot.png"
                      x="-80"
                      y="-15"
                      width="1610"
                      height="245"
                      preserveAspectRatio="xMidYMid slice"
                      filter="url(#footer-photo-lift)"
                    />
                  </g>

                  {/* TOP HALF: solid ivory fill over the letters */}
                  <rect
                    x="-100"
                    y="0"
                    width="1750"
                    height="110"
                    fill="#f5f3ee"
                    clipPath="url(#footer-wordmark-letters)"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 border-t border-white/12 pt-4 text-[11px] text-[#8a9499] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {FOOTER_LEGAL_LINKS.map((item) => (
                <Link
                  key={item.label}
                  href={resolveHref(item.href)}
                  className="transition-colors hover:text-[#f5f3ee]"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <p>{FOOTER_CONTENT.copyright}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
