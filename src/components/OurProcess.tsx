
"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const OurProcess = () => {
    const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const stages = gsap.utils.toArray<HTMLElement>(".process-stage");

      stages.forEach((stage) => {
        const leftElement = stage.querySelector(".process-left");
        const rightElement = stage.querySelector(".process-right");

        if (leftElement) {
          gsap.fromTo(
            leftElement,
            {
              x: -100,
              opacity: 0,
            },
            {
              x: 0,
              opacity: 1,
              duration: 1.1,
              ease: "power3.out",
              scrollTrigger: {
                trigger: stage,
                start: "top 80%",
                toggleActions: "play none none reverse",
              },
            }
          );
        }

        if (rightElement) {
          gsap.fromTo(
            rightElement,
            {
              x: 100,
              opacity: 0,
            },
            {
              x: 0,
              opacity: 1,
              duration: 1.1,
              ease: "power3.out",
              scrollTrigger: {
                trigger: stage,
                start: "top 80%",
                toggleActions: "play none none reverse",
              },
            }
          );
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);
  return (
   <section
  ref={sectionRef}
  id="process"
  className="relative w-full overflow-hidden bg-[#050505] text-white"
>
      {/* Section introduction */}
      <div className="mx-auto w-full px-6 pt-28 pb-16 md:px-12 lg:px-20">
        <p className="mb-5 text-xs uppercase tracking-[0.35em] text-white/50">
          Studio Cave — How We Work
        </p>

        <h2 className="max-w-4xl text-5xl font-bold uppercase leading-[0.95] tracking-tight md:text-7xl lg:text-8xl">
          Our
          <br />
    Process<span className="text-white">.</span>
        </h2>

        <p className="mt-8 max-w-xl text-sm leading-7 text-white/55 md:text-base">
          From the first conversation to the final handover,
          every project follows a thoughtful process shaped
          around creativity, precision and purpose.
        </p>
   
      </div>

      {/* STAGE 01 — INITIAL CONSULTATION */}

      {/* STAGE 01 — INITIAL CONSULTATION */}
      <div className="relative mx-auto w-full max-w-[1440px] px-6 pb-20 md:px-12 lg:px-20">

        {/* TWO-COLUMN STAGE LAYOUT */}
        <div className="process-stage grid grid-cols-1 items-center gap-12 md:grid-cols-2 md:gap-10 lg:gap-16">

          {/* LEFT — NUMBER AND IMAGE */}
          <div className="relative min-h-[420px] md:min-h-[580px]">

            {/* Giant background number */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-5 -top-8 z-0 select-none text-[300px] font-black leading-none tracking-[-0.1em] text-[#E8DFCC] md:-left-8 md:-top-12 md:text-[440px] lg:-left-10 lg:text-[540px]"
            >
              01
            </div>

            {/* Architectural image */}
            <div className="absolute left-0 top-[140px] z-10 w-[95%] md:top-[190px] md:w-full">
   <div className=" process-left relative aspect-[4/3] w-full overflow-hidden">
  <Image
    src="/images/Initial%20Consultation.png"
    alt="Initial Consultation"
    fill
    className="object-cover"
    priority
  />
</div>
            </div>

          </div>

          {/* RIGHT — STAGE HEADING */}
{/* RIGHT — STAGE HEADING AND DESCRIPTION */}
<div className="process-right relative z-20 md:pl-6 lg:pl-12 md:-translate-y-8 lg:-translate-y-12">

  <p className="mb-5 text-xs font-medium uppercase tracking-[0.3em] text-white/50">
    Stage 01 — Discover
  </p>

  <h3
    style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
    className="text-5xl font-bold uppercase leading-[1.05] tracking-[-0.04em] text-white md:text-6xl lg:text-7xl"
  >
    Initial
    <br />
    Consultation
  </h3>

  {/* Description */}
  <div className="mt-8 max-w-md">
    <p className="mb-4 text-xs uppercase tracking-[0.25em] text-[#C7F23A]">
      Understanding the Vision
    </p>

    <p
      style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
      className="text-base font-medium leading-8 text-white/65"
    >
      Understanding your vision, site context, lifestyle needs,
      and project goals. Every great space begins with a
      conversation.
    </p>
  </div>

</div>

 
        </div>

        {/* STAGE 02 — CONCEPT AND PLANNING */}
        <div className="process-stage mt-28 grid grid-cols-1 items-center gap-12 md:grid-cols-2 md:gap-10 lg:gap-16">

          {/* LEFT — STAGE HEADING AND DESCRIPTION */}
       <div className=" process-left relative z-20 md:pr-6 lg:pr-12 md:-translate-y-8 lg:-translate-y-12">

            <p className="mb-5 text-xs font-medium uppercase tracking-[0.3em] text-white/50">
              Stage 02 — Develop
            </p>

            <h3
              style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
              className="text-5xl font-bold uppercase leading-[1.05] tracking-[-0.04em] text-white md:text-6xl lg:text-7xl"
            >
              Concept
              <br />
              and Planning
            </h3>

            <div className="mt-8 max-w-md">
              <p className="mb-4 text-xs uppercase tracking-[0.25em] text-[#C7F23A]">
                Shaping the Direction
              </p>

              <p
                style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
                className="text-base font-medium leading-8 text-white/65"
              >
                Transforming the initial vision into a clear design direction.
                We explore concepts, spatial possibilities, materials and
                planning strategies to build a strong foundation for the project.
              </p>
            </div>

          </div>

          {/* RIGHT — NUMBER AND IMAGE */}
          <div className="process-right relative min-h-[420px] md:min-h-[580px]">

            {/* Giant background number */}
            <div
              aria-hidden="true"
            className="pointer-events-none absolute -right-5 -top-8 z-0 select-none text-[300px] font-black leading-none tracking-[-0.1em] text-[#E8DFCC] md:-right-8 md:-top-12 md:text-[440px] lg:-right-10 lg:text-[540px]"
            >
              02
            </div>

            {/* Architectural image */}
        <div className="absolute right-5 top-[140px] z-10 w-[95%] md:right-8 md:top-[190px] md:w-full">
         <div className="relative aspect-[4/3] w-full overflow-hidden">
  <Image
    src="/images/Concept&Planning.png"
    alt="Concept and Planning"
    fill
    className="object-cover"
  />
</div>
            </div>

          </div>

        </div>


        {/* STAGE 03 — DESIGN DEVELOPMENT */}
        <div className="process-stage mt-28 grid grid-cols-1 items-center gap-12 md:grid-cols-2 md:gap-10 lg:gap-16">

          {/* LEFT — NUMBER AND IMAGE */}
          <div className= "process-left relative min-h-[420px] md:min-h-[580px]">

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-5 -top-8 z-0 select-none text-[300px] font-black leading-none tracking-[-0.1em] text-[#E8DFCC] md:-left-8 md:-top-12 md:text-[440px] lg:-left-10 lg:text-[540px]"
            >
              03
            </div>

         <div className="absolute left-0 top-[140px] z-10 w-[95%] md:top-[190px] md:w-full">
        <div className="relative aspect-[4/3] w-full overflow-hidden">
  <Image
    src="/images/Design%20Development.png"
    alt="Design Development"
    fill
    className="object-cover"
  />
</div>
            </div>

          </div>

          {/* RIGHT — HEADING AND DESCRIPTION */}
          <div className="process-right relative z-20 md:pl-6 lg:pl-12 md:-translate-y-8 lg:-translate-y-12">

            <p className="mb-5 text-xs font-medium uppercase tracking-[0.3em] text-white/50">
              Stage 03 — Refine
            </p>

            <h3
              style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
              className="text-5xl font-bold uppercase leading-[1.05] tracking-[-0.04em] text-white md:text-6xl lg:text-7xl"
            >
              Design
              <br />
              Development
            </h3>

            <div className="mt-8 max-w-md">
              <p className="mb-4 text-xs uppercase tracking-[0.25em] text-[#C7F23A]">
                Bringing Ideas to Life
              </p>

              <p
                style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
                className="text-base font-medium leading-8 text-white/65"
              >
                Developing the selected concept into detailed designs.
                We refine layouts, materials, finishes and architectural
                details to bring clarity and character to every space.
              </p>
            </div>

          </div>

        </div>

        {/* STAGE 04 — PROJECT EXECUTION */}
       <div className="process-stage mt-28 grid grid-cols-1 items-center gap-12 md:grid-cols-2 md:gap-10 lg:gap-16">

          {/* LEFT — HEADING AND DESCRIPTION */}
       <div className="process-left relative z-20 md:pr-6 lg:pr-12 md:-translate-y-8 lg:-translate-y-12">

            <p className="mb-5 text-xs font-medium uppercase tracking-[0.3em] text-white/50">
              Stage 04 — Build
            </p>

            <h3
              style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
              className="text-5xl font-bold uppercase leading-[1.05] tracking-[-0.04em] text-white md:text-6xl lg:text-7xl"
            >
              Project
              <br />
              Execution
            </h3>

            <div className="mt-8 max-w-md">
              <p className="mb-4 text-xs uppercase tracking-[0.25em] text-[#C7F23A]">
                From Design to Reality
              </p>

              <p
                style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
                className="text-base font-medium leading-8 text-white/65"
              >
                Bringing the design to life through careful coordination
                and execution. We oversee the process, maintain quality
                and ensure every detail follows the design intent.
              </p>
            </div>

          </div>

          {/* RIGHT — NUMBER AND IMAGE */}
         <div className="process-right relative min-h-[420px] md:min-h-[580px]">

            <div
              aria-hidden="true"
className="pointer-events-none absolute -right-5 -top-8 z-0 select-none text-[300px] font-black leading-none tracking-[-0.1em] text-[#E8DFCC] md:-right-8 md:-top-12 md:text-[440px] lg:-right-10 lg:text-[540px]"
            >
              04
            </div>

            <div className="absolute right-5 top-[140px] z-10 w-[95%] md:right-8 md:top-[190px] md:w-full">
         <div className="relative aspect-[4/3] w-full overflow-hidden">
  <Image
    src="/images/Project%20Execution.png"
    alt="Project Execution"
    fill
    className="object-cover"
  />
</div>
            </div>

          </div>

        </div>

        {/* STAGE 05 — FINAL HANDOVER */}
    <div className="process-stage mt-28 grid grid-cols-1 items-center gap-12 md:grid-cols-2 md:gap-10 lg:gap-16">

          {/* LEFT — NUMBER AND IMAGE */}
 <div className="process-left relative min-h-[420px] md:min-h-[580px]">

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-5 -top-8 z-0 select-none text-[300px] font-black leading-none tracking-[-0.1em] text-[#E8DFCC] md:-left-8 md:-top-12 md:text-[440px] lg:-left-10 lg:text-[540px]"
            >
              05
            </div>

          <div className="absolute left-0 top-[140px] z-10 w-[95%] md:top-[190px] md:w-full">
       <div className="relative aspect-[4/3] w-full overflow-hidden">
  <Image
    src="/images/Final%20Handover.png"
    alt="Final Handover"
    fill
    className="object-cover"
  />
</div>
            </div>

          </div>

          {/* RIGHT — HEADING AND DESCRIPTION */}
  <div className="process-right relative z-20 md:pl-6 lg:pl-12 md:-translate-y-8 lg:-translate-y-12">

            <p className="mb-5 text-xs font-medium uppercase tracking-[0.3em] text-white/50">
              Stage 05 — Complete
            </p>

            <h3
              style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
              className="text-5xl font-bold uppercase leading-[1.05] tracking-[-0.04em] text-white md:text-6xl lg:text-7xl"
            >
              Final
              <br />
              Handover
            </h3>

            <div className="mt-8 max-w-md">
              <p className="mb-4 text-xs uppercase tracking-[0.25em] text-[#C7F23A]">
                The Space Is Yours
              </p>

              <p
                style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
                className="text-base font-medium leading-8 text-white/65"
              >
                Completing the project with a final review and handover.
                Every detail is checked before we present you with a
                finished space, ready to be experienced and enjoyed.
              </p>
            </div>

          </div>

        </div>

      </div>

    </section>


  );
};

export default OurProcess;
