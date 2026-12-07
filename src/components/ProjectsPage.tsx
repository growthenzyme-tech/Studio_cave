"use client";

import Image from "next/image";
import Link from "next/link";
import { PROJECT_CATEGORY_GROUPS } from "@/data/projects";

/**
 * Dedicated Projects page — portfolio grouped by Studio Cave service
 * categories, with project photographs displayed beneath each category.
 */
export default function ProjectsPage() {
  return (
    <main className="bg-ivory text-[#171815]">
      {/* Page header */}
      <section className="px-4 pb-8 pt-28 sm:px-7 sm:pb-10 sm:pt-32 lg:px-10 lg:pb-12 lg:pt-36">
        <div className="mx-auto max-w-[1380px]">
          <div className="mb-8 flex flex-col gap-3.5 sm:mb-10 sm:gap-5">
            <h1 className="max-w-3xl text-4xl font-semibold leading-[1.1] tracking-[-0.03em] sm:text-5xl lg:text-[3.5rem]">
              Projects
            </h1>
            <p
              style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
              className="max-w-2xl text-justify text-[1.0625rem] font-medium leading-[1.7] text-[#171815]/85 sm:text-[1.125rem]"
            >
              Browse Studio Cave projects under each service we provide —
              architecture, interior design, project construction, and turnkey
              solutions.
            </p>
          </div>
        </div>
      </section>

      {/* Service categories with photo galleries */}
      {PROJECT_CATEGORY_GROUPS.map((group) => (
        <section
          key={group.slug}
          id={`projects-${group.slug}`}
          aria-labelledby={`projects-heading-${group.slug}`}
          className="px-4 pb-14 sm:px-7 sm:pb-16 lg:px-10 lg:pb-20"
        >
          <div className="mx-auto max-w-[1380px]">
            <div className="mb-6 sm:mb-8">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#151717]">
                {group.number}
              </p>
              <h2
                id={`projects-heading-${group.slug}`}
                className="font-[family-name:var(--font-playfair)] text-2xl font-normal uppercase tracking-[0.06em] text-[#191919] sm:text-[1.75rem] md:text-3xl"
              >
                {group.title}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-0 sm:grid-cols-2 lg:grid-cols-3">
              {group.photos.map((photo, index) => {
                const count = group.photos.length;
                const isLast = index === count - 1;
                const smSpan = count % 2 === 1 ? "sm:col-span-2" : "sm:col-span-1";
                const lgSpan =
                  count % 3 === 1
                    ? "lg:col-span-3"
                    : count % 3 === 2
                      ? "lg:col-span-2"
                      : "lg:col-span-1";

                return (
                  <figure
                    key={photo.id}
                    className={`relative aspect-[4/3] overflow-hidden bg-nude ${
                      isLast ? `${smSpan} ${lgSpan}` : ""
                    }`}
                  >
                    <Image
                      src={photo.image}
                      alt={photo.imageAlt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                  </figure>
                );
              })}
            </div>
          </div>
        </section>
      ))}

      {/* CTA */}
      <section className="bg-nude px-5 py-14 text-[#171815] sm:px-8 sm:py-16">
        <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-7 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 font-[family-name:var(--font-playfair)] text-2xl sm:text-[1.75rem] md:text-3xl font-normal uppercase tracking-[0.06em] text-[#191919]">
              Planning a project?
            </p>
            <h2 className="max-w-2xl text-3xl font-medium leading-tight tracking-[-0.03em] sm:text-4xl">
              Let’s turn your ideas into a space that works.
            </h2>
          </div>
          <Link
            href="/#contact"
            className="inline-flex w-fit items-center border border-walnut/50 bg-walnut px-5 py-4 text-[10px] font-bold uppercase tracking-[0.16em] text-ivory transition-colors hover:bg-walnut-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-walnut"
          >
            Talk to Studio Cave
          </Link>
        </div>
      </section>
    </main>
  );
}
