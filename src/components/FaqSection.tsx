"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { FAQ_ITEMS } from "@/data/faq";

/**
 * Interactive FAQ section matching Studio Cave's monochrome black, white,
 * and slate-grey editorial palette across a dark header band, white accordion,
 * and closing dark CTA card.
 */
export default function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(null);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      aria-label="Frequently Asked Questions"
      className="relative z-40 w-full scroll-mt-16 overflow-x-clip bg-[#f8f5f0] font-sans text-[#171815] md:scroll-mt-20"
    >
      {/* 1. DARK ARCHITECTURAL HEADER BAND */}
      <div
        id="faq-banner"
        className="w-full bg-[#1f1e1c] px-4 pb-10 pt-16 text-white sm:px-8 sm:pb-12 sm:pt-20 md:px-12 md:pb-14 md:pt-24 lg:px-16 lg:pb-16 lg:pt-28"
      >
        <div className="mx-auto w-full">
          {/* Editorial two-column header: FAQ label left, GOT QUESTIONS? + We've got you right */}
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-white/80 md:pb-1.5">
              FAQ
            </p>

            <h2
              style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
              className="ml-auto max-w-2xl text-right text-[1.75rem] font-semibold leading-[1.06] tracking-[-0.04em] sm:text-4xl md:text-[3.35rem] md:leading-[56.28px] md:tracking-[-2.144px]"
            >
              <span className="block uppercase text-white">
                GOT QUESTIONS?
              </span>
              <span className="block text-[#8a9499]">We&apos;ve got you.</span>
            </h2>
          </div>
        </div>
      </div>

      {/* 2. LIGHT WARM-IVORY INTERACTIVE ACCORDION */}
      <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8 sm:py-20 lg:py-24">
        <div className="border-t border-[#171815]/12">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;

            return (
              <div
                key={item.id}
                className="border-b border-[#171815]/12"
              >
                <button
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  className="group flex w-full cursor-pointer touch-manipulation items-center justify-between gap-4 py-5 text-left transition-colors sm:py-6"
                >
                  <span className="text-[13.5px] font-medium uppercase tracking-[0.04em] text-[#171815] transition-colors group-hover:text-black sm:text-[15px]">
                    {item.question}
                  </span>

                  <ChevronDown
                    size={18}
                    strokeWidth={1.6}
                    aria-hidden="true"
                    className={`shrink-0 text-[#171815]/70 transition-transform duration-300 ease-out ${
                      isOpen ? "rotate-180" : "rotate-0"
                    }`}
                  />
                </button>

                <div
                  id={`faq-panel-${item.id}`}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isOpen
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="min-h-0 overflow-hidden">
                    <p className="pb-6 pr-6 text-[13.5px] font-normal leading-[1.7] text-[#5c6569] sm:text-[14.5px]">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. BOTTOM DARK CTA BANNER */}
      <div className="mx-auto max-w-5xl px-4 pb-16 sm:px-8 sm:pb-20 lg:px-12 lg:pb-24">
        <div className="flex flex-col justify-between gap-6 bg-[#1f1e1c] px-6 py-8 text-white sm:px-10 sm:py-10 md:flex-row md:items-center md:gap-10 lg:px-12 lg:py-11">
          <div className="max-w-2xl">
            <h3 className="text-xl font-medium uppercase tracking-[-0.01em] text-white sm:text-2xl md:text-[1.75rem]">
              Still Have Questions?
            </h3>
            <p
              style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
              className="mt-2.5 text-[1.25rem] font-medium leading-[32px] text-white/68"
            >
              Feel free to reach out to us. Our dedicated studio team is ready
              to address any inquiries about architectural design, interiors,
              construction, or turnkey delivery.
            </p>
          </div>

          <Link
            href="#contact"
            className="inline-flex w-fit shrink-0 items-center justify-center rounded-none bg-white px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#171815] transition-colors duration-200 hover:bg-[#e9e8e3]"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </section>
  );
}
