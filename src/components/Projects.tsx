"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { FEATURED_PROJECTS, type ProjectItem } from "@/data/projects";

const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));

/**
 * Stacked editorial Projects showcase on a full-width pure black canvas.
 *
 * Four full-bleed horizontal architectural plates stack progressively using
 * sticky positioning paired with a damped requestAnimationFrame GPU transform
 * loop. Only the active frontmost card reveals its background photograph while
 * inactive cards (waiting below or tucked behind) remain in pure black,
 * reversing smoothly when scrolling up.
 */
export default function Projects() {
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const innerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const mediaRefs = useRef<Array<HTMLDivElement | null>>([]);
  const imageWrapRefs = useRef<Array<HTMLDivElement | null>>([]);

  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) return;

    const currentCover = FEATURED_PROJECTS.map(() => 0);
    const currentPan = FEATURED_PROJECTS.map(() => 0);
    const currentReveal = FEATURED_PROJECTS.map((_, idx) => (idx === 0 ? 1 : 0));
    let raf = 0;
    let lastTime = 0;

    const smoothstep = (t: number) => t * t * (3 - 2 * t);

    const tick = (now: number) => {
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60;
      lastTime = now;
      const vh = window.innerHeight || 900;
      const smooth = 1 - Math.exp(-10 * dt);
      const revealSmooth = 1 - Math.exp(-12 * dt);
      let stillMoving = false;

      FEATURED_PROJECTS.forEach((_, idx) => {
        const card = cardRefs.current[idx];
        const inner = innerRefs.current[idx];
        const media = mediaRefs.current[idx];
        const imgWrap = imageWrapRefs.current[idx];
        if (!card || !inner || !media || !imgWrap) return;

        const rect = card.getBoundingClientRect();

        // Synchronized subtle vertical image pan while passing through viewport
        const viewProgress = clamp((vh - rect.top) / (vh + rect.height));
        const targetPan = (viewProgress - 0.5) * -32;

        // Smooth handoff from previous card (0 -> 1 as this card becomes front)
        let enterFromPrev = 1;
        const prevCard = cardRefs.current[idx - 1];
        if (prevCard) {
          const prevRect = prevCard.getBoundingClientRect();
          const prevSpan = Math.max(1, prevRect.height - 20);
          const overlapFromPrev = clamp((prevRect.bottom - rect.top) / prevSpan);
          enterFromPrev = smoothstep(clamp((overlapFromPrev - 0.32) / 0.3));
        }

        // Smooth handoff to next card (1 -> 0 as the next card takes the front)
        let targetCover = 0;
        let exitToNext = 1;
        const nextCard = cardRefs.current[idx + 1];
        if (nextCard) {
          const nextRect = nextCard.getBoundingClientRect();
          const overlapSpan = Math.max(1, rect.height - 20);
          targetCover = clamp((rect.bottom - nextRect.top) / overlapSpan);
          exitToNext = 1 - smoothstep(clamp((targetCover - 0.32) / 0.3));
        }

        const targetReveal = enterFromPrev * exitToNext;

        currentCover[idx] += (targetCover - currentCover[idx]) * smooth;
        currentPan[idx] += (targetPan - currentPan[idx]) * smooth;
        currentReveal[idx] += (targetReveal - currentReveal[idx]) * revealSmooth;

        if (
          Math.abs(targetCover - currentCover[idx]) > 0.001 ||
          Math.abs(targetPan - currentPan[idx]) > 0.02 ||
          Math.abs(targetReveal - currentReveal[idx]) > 0.001
        ) {
          stillMoving = true;
        }

        const c = currentCover[idx];
        const scale = (1 - c * 0.032).toFixed(4);
        const shiftY = (-c * 8).toFixed(2);
        inner.style.transform = `translate3d(0, ${shiftY}px, 0) scale(${scale})`;
        imgWrap.style.transform = `translate3d(0, ${currentPan[idx].toFixed(2)}px, 0) scale(1.07)`;
        media.style.opacity = currentReveal[idx].toFixed(3);
      });

      if (stillMoving) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
        lastTime = 0;
      }
    };

    const scheduleUpdate = () => {
      if (!raf) {
        raf = requestAnimationFrame(tick);
      }
    };

    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  useEffect(() => {
    if (!selectedProject) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedProject(null);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProject]);

  return (
    <section
      id="projects"
      aria-label="Studio Cave Projects"
      className="relative z-40 w-full scroll-mt-16 overflow-x-clip bg-black font-sans text-white md:scroll-mt-20"
    >
      {/* Editorial Top Heading with generous surrounding whitespace */}
      <div className="w-full px-5 pb-14 pt-24 sm:px-10 sm:pb-20 sm:pt-28 md:px-14 lg:px-20 lg:pb-24 lg:pt-36">
        <p className="mb-5 text-xs font-normal tracking-[0.12em] text-white/60 sm:mb-6 sm:text-sm">
          Projects
        </p>

        <h2 className="max-w-5xl text-[clamp(2.35rem,6vw,5.4rem)] font-light leading-[1.03] tracking-[-0.04em] text-white">
          <span className="block">Where Vision Meets</span>
          <span className="block">Design and Creativity.</span>
        </h2>
      </div>

      {/* Full-Width Stacked Scroll Cards (01 -> 04) */}
      <div className="relative w-full">
        {FEATURED_PROJECTS.map((project, idx) => {
          const isLast = idx === FEATURED_PROJECTS.length - 1;
          const stickyTopDesktop = 68 + idx * 20;

          return (
            <div
              key={project.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              style={{ top: `${stickyTopDesktop}px`, zIndex: 10 + idx }}
              className={`sticky w-full ${
                isLast ? "mb-0" : "mb-[22svh] sm:mb-[26svh] md:mb-[30svh]"
              }`}
            >
              <div
                ref={(el) => {
                  innerRefs.current[idx] = el;
                }}
                className="relative h-[68svh] min-h-[430px] w-full origin-top overflow-hidden border-b border-t border-white/18 bg-black will-change-transform sm:h-[72svh] md:h-[78svh] lg:min-h-[600px]"
              >
                <button
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  aria-label={`View ${project.name} project details`}
                  className="group relative flex h-full w-full cursor-pointer flex-col justify-between p-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 sm:px-10 sm:py-8 md:px-14 md:py-10 lg:px-20 lg:py-12"
                >
                  {/* Media layer: visible only when this card is in front; others stay pure black */}
                  <div
                    ref={(el) => {
                      mediaRefs.current[idx] = el;
                    }}
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 transition-none will-change-[opacity] ${
                      idx === 0 ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    {/* Full-bleed low-contrast cinematic architectural photograph */}
                    <div
                      ref={(el) => {
                        imageWrapRefs.current[idx] = el;
                      }}
                      className="pointer-events-none absolute inset-0 scale-[1.07] will-change-transform"
                    >
                      <Image
                        src={project.image}
                        alt={project.imageAlt}
                        fill
                        unoptimized
                        sizes="100vw"
                        className="object-cover brightness-[0.76] contrast-[0.94] saturate-[0.82] transition-all duration-700 ease-out group-hover:brightness-[0.84] group-hover:saturate-[0.92]"
                      />
                    </div>

                    {/* Subtle dark translucent overlay keeping oversized white type clear */}
                    <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.48)_0%,rgba(0,0,0,0.34)_45%,rgba(0,0,0,0.68)_100%)]" />
                  </div>

                  {/* Top metadata row: thin numbered circle + compact category & description */}
                  <div className="relative z-10 flex max-w-xl items-start gap-4 sm:gap-6 md:gap-8">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/55 text-[11px] font-light tracking-[0.12em] text-white sm:h-10 sm:w-10">
                      {project.number}
                    </span>

                    <div className="pt-0.5">
                      <p className="mb-1.5 text-[11px] font-normal uppercase tracking-[0.2em] text-white/60">
                        {project.category}
                      </p>
                      <p className="max-w-[34ch] text-[12.5px] font-light leading-[1.58] text-white/84 sm:text-[14px] md:text-[15px]">
                        {project.shortDescription}
                      </p>
                    </div>
                  </div>

                  {/* Bottom hero display title row: oversized thin underline text + large thin arrow */}
                  <div className="relative z-10 flex w-full items-end justify-between gap-6 pt-8">
                    <h3 className="inline-block border-b border-white/55 pb-[0.06em] text-[clamp(3.25rem,9.5vw,10.8rem)] font-light leading-[0.9] tracking-[-0.05em] text-white">
                      {project.name}
                    </h3>

                    <span
                      aria-hidden="true"
                      className="mb-2 shrink-0 text-white/90 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-3 sm:mb-3 md:mb-4"
                    >
                      <svg
                        viewBox="0 0 80 40"
                        fill="none"
                        className="h-7 w-14 sm:h-9 sm:w-20 md:h-11 md:w-24 lg:h-12 lg:w-28"
                      >
                        <path
                          d="M2 20H76M76 20L59 4M76 20L59 36"
                          stroke="currentColor"
                          strokeWidth="1.35"
                          strokeLinecap="square"
                        />
                      </svg>
                    </span>
                  </div>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Supporting closing editorial statement with generous vertical whitespace */}
      <div className="w-full px-5 py-24 sm:px-10 sm:py-28 md:px-14 md:py-32 lg:px-20 lg:py-40">
        <p className="max-w-xl text-base font-light leading-[1.65] tracking-[-0.01em] text-white/75 sm:text-lg md:text-xl">
          Studio Cave guides every project from spatial concept and architectural
          detailing to disciplined construction and turnkey handover.
        </p>
      </div>

      {/* Full-screen architectural project inspection plate */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedProject.name}
          onClick={() => setSelectedProject(null)}
          className="fixed inset-0 z-[150] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md sm:p-6 md:p-10"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl border border-white/20 bg-[#0b0c0b] text-white"
          >
            <button
              type="button"
              onClick={() => setSelectedProject(null)}
              aria-label="Close project preview"
              className="absolute right-3 top-3 z-20 flex h-10 w-10 cursor-pointer items-center justify-center border border-white/30 bg-black/75 text-white transition-colors hover:bg-white hover:text-black sm:right-5 sm:top-5"
            >
              <X size={18} strokeWidth={1.5} />
            </button>

            <div className="relative aspect-[16/9] w-full bg-black">
              <Image
                src={selectedProject.image}
                alt={selectedProject.imageAlt}
                fill
                unoptimized
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="object-cover"
              />
            </div>

            <div className="flex flex-col gap-3 border-t border-white/15 p-6 sm:p-8 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <p className="mb-2 text-[11px] uppercase tracking-[0.22em] text-white/60">
                  {selectedProject.number} · {selectedProject.category}
                </p>
                <h3 className="text-3xl font-light tracking-[-0.04em] text-white sm:text-4xl">
                  {selectedProject.name}
                </h3>
                <p className="mt-2.5 text-sm font-light leading-[1.65] text-white/75">
                  {selectedProject.shortDescription}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
