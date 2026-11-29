"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Image from "next/image";
import { FEATURED_PROJECTS } from "@/data/projects";

const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));
const smoothstep = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const mixRgba = (
  from: [number, number, number, number],
  to: [number, number, number, number],
  t: number
) =>
  `rgba(${Math.round(lerp(from[0], to[0], t))}, ${Math.round(
    lerp(from[1], to[1], t)
  )}, ${Math.round(lerp(from[2], to[2], t))}, ${lerp(
    from[3],
    to[3],
    t
  ).toFixed(3)})`;

const CARD_VARS = {
  ink: [
    [23, 24, 21, 1] as [number, number, number, number],
    [255, 255, 255, 1] as [number, number, number, number],
  ],
  muted: [
    [120, 133, 138, 1] as [number, number, number, number],
    [255, 255, 255, 0.64] as [number, number, number, number],
  ],
  body: [
    [23, 24, 21, 0.78] as [number, number, number, number],
    [255, 255, 255, 0.86] as [number, number, number, number],
  ],
  rule: [
    [23, 24, 21, 0.42] as [number, number, number, number],
    [255, 255, 255, 0.55] as [number, number, number, number],
  ],
  border: [
    [23, 24, 21, 0.14] as [number, number, number, number],
    [255, 255, 255, 0.2] as [number, number, number, number],
  ],
};

const getCardVars = (mix: number): CSSProperties =>
  ({
    "--card-ink": mixRgba(CARD_VARS.ink[0], CARD_VARS.ink[1], mix),
    "--card-muted": mixRgba(CARD_VARS.muted[0], CARD_VARS.muted[1], mix),
    "--card-body": mixRgba(CARD_VARS.body[0], CARD_VARS.body[1], mix),
    "--card-rule": mixRgba(CARD_VARS.rule[0], CARD_VARS.rule[1], mix),
    "--card-border": mixRgba(CARD_VARS.border[0], CARD_VARS.border[1], mix),
  }) as CSSProperties;

/**
 * Stacked editorial Projects showcase on a full-width pure white canvas.
 *
 * Four full-bleed horizontal architectural plates stack progressively using
 * sticky positioning paired with a damped requestAnimationFrame GPU transform
 * loop. Only the active frontmost card reveals its background photograph while
 * inactive cards (waiting below or tucked behind) stay crisp white, reversing
 * smoothly when scrolling up.
 */
export default function Projects() {
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const innerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const mediaRefs = useRef<Array<HTMLDivElement | null>>([]);
  const imageWrapRefs = useRef<Array<HTMLDivElement | null>>([]);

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

    const getStackSpan = (
      upper: HTMLElement,
      lower: HTMLElement,
      upperHeight: number
    ) => {
      const stepPx = Math.max(
        0,
        parseFloat(getComputedStyle(lower).top || "0") -
          parseFloat(getComputedStyle(upper).top || "0")
      );
      return Math.max(1, upperHeight - (stepPx || 16));
    };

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
          const prevSpan = getStackSpan(prevCard, card, prevRect.height);
          const overlapFromPrev = clamp((prevRect.bottom - rect.top) / prevSpan);
          enterFromPrev = smoothstep(clamp((overlapFromPrev - 0.32) / 0.3));
        }

        // Smooth handoff to next card (1 -> 0 as the next card takes the front)
        let targetCover = 0;
        let exitToNext = 1;
        const nextCard = cardRefs.current[idx + 1];
        if (nextCard) {
          const nextRect = nextCard.getBoundingClientRect();
          const overlapSpan = getStackSpan(card, nextCard, rect.height);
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
        const r = currentReveal[idx];
        const inkMix = smoothstep(clamp((r - 0.34) / 0.22));
        const scale = (1 - c * 0.032).toFixed(4);
        const shiftY = (-c * 8).toFixed(2);
        inner.style.transform = `translate3d(0, ${shiftY}px, 0) scale(${scale})`;
        (["ink", "muted", "body", "rule", "border"] as const).forEach(
          (token) => {
            inner.style.setProperty(
              `--card-${token}`,
              mixRgba(CARD_VARS[token][0], CARD_VARS[token][1], inkMix)
            );
          }
        );
        imgWrap.style.transform = `translate3d(0, ${currentPan[idx].toFixed(2)}px, 0) scale(1.07)`;
        media.style.opacity = r.toFixed(3);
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

  return (
    <section
      id="projects"
      aria-label="Studio Cave Projects"
      className="relative z-40 w-full scroll-mt-16 overflow-x-clip bg-white font-sans text-[#171815] md:scroll-mt-20"
    >
      {/* Editorial monograph section header matching Services & FeaturedVideo */}
      <div className="w-full px-4 pb-8 pt-14 sm:px-8 sm:pb-10 sm:pt-20 md:px-12 md:pb-12 md:pt-24 lg:px-16 lg:pb-14 lg:pt-28">
        <div className="flex flex-col gap-3.5 border-b border-[#171815]/14 pb-6 sm:gap-5 sm:pb-8 md:flex-row md:items-end md:justify-between md:gap-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#151717] md:pb-1.5">
            Projects
          </p>

          <h2 className="ml-auto max-w-2xl text-right text-[1.75rem] font-semibold leading-[1.06] tracking-[-0.04em] text-[#171815] sm:text-4xl md:text-5xl lg:text-[3.35rem]">
            Where Vision Meets{" "}
            <span className="text-[#78858A] sm:block">
              Design and Creativity.
            </span>
          </h2>
        </div>
      </div>

      {/* Full-Width Stacked Scroll Cards (01 -> 04) */}
      <div className="relative w-full [--stack-base:60px] [--stack-step:12px] md:[--stack-base:68px] md:[--stack-step:20px]">
        {FEATURED_PROJECTS.map((project, idx) => {
          const isLast = idx === FEATURED_PROJECTS.length - 1;

          return (
            <div
              key={project.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              style={{
                top: `calc(var(--stack-base) + ${idx} * var(--stack-step))`,
                zIndex: 10 + idx,
              }}
              className={`sticky w-full ${
                isLast ? "mb-0" : "mb-[16svh] sm:mb-[22svh] md:mb-[30svh]"
              }`}
            >
              <div
                ref={(el) => {
                  innerRefs.current[idx] = el;
                }}
                style={{
                  ...getCardVars(idx === 0 ? 1 : 0),
                  borderColor: "var(--card-border)",
                }}
                className="relative h-[58svh] min-h-[340px] w-full origin-top overflow-hidden border-b border-t bg-white will-change-transform sm:h-[68svh] sm:min-h-[430px] md:h-[78svh] lg:min-h-[600px]"
              >
                <article className="group relative flex h-full w-full flex-col justify-between px-5 py-6 text-left sm:px-10 sm:py-8 md:px-14 md:py-10 lg:px-20 lg:py-12">
                  {/* Media layer: visible only when this card is in front; others stay crisp white */}
                  <div
                    ref={(el) => {
                      mediaRefs.current[idx] = el;
                    }}
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 bg-black transition-none will-change-[opacity] ${idx === 0 ? "opacity-100" : "opacity-0"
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

                  {/* Top metadata row: compact category & description */}
                  <div className="relative z-10 max-w-xl pt-0.5">
                    <p
                      style={{ color: "var(--card-muted)" }}
                      className="mb-1.5 text-[11px] font-normal uppercase tracking-[0.2em]"
                    >
                      {project.category}
                    </p>
                    <p
                      style={{
                        color: "var(--card-body)",
                        fontFamily: "Arial, Helvetica, sans-serif",
                      }}
                      className="max-w-[38ch] text-[1.25rem] font-medium leading-[32px]"
                    >
                      {project.shortDescription}
                    </p>
                  </div>

                  {/* Bottom hero display title row */}
                  <div className="relative z-10 flex w-full items-end pt-6 sm:pt-8">
                    <h3
                      style={{
                        color: "var(--card-ink)",
                        borderColor: "var(--card-rule)",
                      }}
                      className="inline-block border-b pb-[0.06em] text-[clamp(2.65rem,11vw,10.8rem)] font-light leading-[0.9] tracking-[-0.05em] sm:text-[clamp(3.25rem,9.5vw,10.8rem)]"
                    >
                      {project.name}
                    </h3>
                  </div>
                </article>
              </div>
            </div>
          );
        })}
      </div>

      {/* Supporting closing editorial statement */}
      <div className="w-full px-4 py-8 sm:px-8 sm:py-12 md:px-12 md:py-14 lg:px-16 lg:py-16">
        <p
          style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
          className="max-w-2xl text-[1.25rem] font-medium leading-[32px]"
        >
          <span className="text-black">
            Studio Cave guides every project from spatial concept and
            architectural detailing{" "}
          </span>
          <span className="text-[#78858A]">
            to disciplined construction and turnkey handover.
          </span>
        </p>
      </div>
    </section>
  );
}
