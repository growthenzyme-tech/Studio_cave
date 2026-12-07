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
      className="relative z-40 w-full scroll-mt-16 overflow-x-clip bg-ivory font-sans text-[#171815] md:scroll-mt-20"
    >
      {/* 1. WARM SAND EDITORIAL HEADER BAND */}
      <div
        id="faq-banner"
        className="w-full bg-sand px-4 pb-8 pt-6 text-[#171815] sm:px-8 sm:pb-10 sm:pt-8 md:px-12 md:pb-12 md:pt-8 lg:px-16 lg:pb-14 lg:pt-10"
      >
        <div className="flex flex-col gap-3.5 border-b border-[#171815]/14 pb-6 sm:gap-5 sm:pb-8">
          <p className="font-[family-name:var(--font-playfair)] text-2xl sm:text-[1.75rem] md:text-3xl font-normal uppercase tracking-[0.06em] text-[#191919] md:pb-1.5">
            FAQ
          </p>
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
                    <p className="pb-6 pr-6 text-[13.5px] font-normal leading-[1.7] text-[#6b5d4e] sm:text-[14.5px]">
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
        <div className="flex flex-col justify-between gap-6 bg-nude px-6 py-8 text-[#171815] sm:px-10 sm:py-10 md:flex-row md:items-center md:gap-10 lg:px-12 lg:py-11">
          <div className="max-w-2xl">
            <h3 className="text-xl font-medium uppercase tracking-[-0.01em] text-[#171815] sm:text-2xl md:text-[1.75rem]">
              Still Have Questions?
            </h3>
            <p
              style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
              className="mt-2.5 text-[1.25rem] font-medium leading-[32px] text-[#171815]/72"
            >
              Feel free to reach out to us. Our dedicated studio team is ready
              to address any inquiries about architectural design, interiors,
              construction, or turnkey delivery.
            </p>
          </div>

          <Link
            href="#contact"
            className="inline-flex w-fit shrink-0 items-center justify-center rounded-none bg-walnut px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-ivory transition-colors duration-300 hover:bg-walnut-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-walnut"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </section>
  );
}
