"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { FAQ_ITEMS } from "@/data/faq";

/**
 * Centered architectural FAQ ledger featuring numbered questions, active
 * walnut highlights, and smooth accordion expansion.
 */
export default function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(
    FAQ_ITEMS[0]?.id ?? null
  );

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      aria-label="Frequently Asked Questions"
      className="relative z-40 w-full scroll-mt-16 overflow-x-clip bg-ivory font-sans text-[#171815] md:scroll-mt-20"
    >
      {/* 1. EDITORIAL HEADER */}
      <div
        id="faq-banner"
        className="w-full px-4 pb-8 pt-6 text-[#171815] sm:px-8 sm:pb-10 sm:pt-8 md:px-12 md:pb-12 md:pt-8 lg:px-16 lg:pb-14 lg:pt-10"
      >
        <div className="flex flex-col gap-3.5 border-b border-[#171815]/14 pb-6 sm:gap-5 sm:pb-8">
          <p className="font-[family-name:var(--font-playfair)] text-2xl font-normal uppercase tracking-[0.06em] text-[#191919] sm:text-[1.75rem] md:pb-1.5 md:text-3xl">
            FAQ
          </p>
        </div>
      </div>

      {/* 2. CENTERED NUMBERED ACCORDION LEDGER */}
      <div className="mx-auto max-w-4xl px-4 pb-16 pt-2 sm:px-8 sm:pb-20 sm:pt-4 lg:pb-28 lg:pt-6">
        <div className="border-t border-[#191919]/14">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;

            return (
              <div
                key={item.id}
                className={`border-b border-l-2 border-[#191919]/14 transition-colors duration-300 ${
                  isOpen
                    ? "border-l-walnut bg-sand/35"
                    : "border-l-transparent hover:bg-sand/20"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  className="group flex w-full cursor-pointer touch-manipulation items-center justify-between gap-4 px-4 py-5 text-left sm:gap-6 sm:px-6 sm:py-6"
                >
                  <span className="min-w-0 text-[14px] font-semibold uppercase tracking-[0.04em] text-[#191919] transition-colors duration-300 sm:text-[15.5px]">
                    {item.question}
                  </span>

                  <span
                    aria-hidden="true"
                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center border transition-all duration-300 ${
                      isOpen
                        ? "border-walnut bg-walnut text-ivory"
                        : "border-taupe/55 bg-ivory text-[#191919] group-hover:border-walnut group-hover:text-walnut"
                    }`}
                  >
                    <Plus
                      size={16}
                      strokeWidth={1.75}
                      className={`transition-transform duration-300 ease-out ${
                        isOpen ? "rotate-45" : "rotate-0"
                      }`}
                    />
                  </span>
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
                    <p className="px-4 pb-6 pr-12 text-[14px] font-normal leading-[1.78] text-[#544232]/90 sm:px-6 sm:pb-7 sm:pr-16 sm:text-[15px]">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
