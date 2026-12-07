"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Clock3 } from "lucide-react";
import { formatArticleDate, type BlogArticle } from "@/data/blog";

const PAGE_SIZE = 3;

function formatCategory(category: string) {
  return category === "Construction & Project Management"
    ? "Project Construction"
    : category;
}

export default function BlogListing({ articles: allArticles }: { articles: BlogArticle[] }) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const featured = allArticles[0];
  const categories = ["All", ...new Set(allArticles.map((article) => article.category))];
  const matchingArticles = selectedCategory === "All"
    ? allArticles
    : allArticles.filter((article) => article.category === selectedCategory);
  const articles = matchingArticles.slice(0, visibleCount);
  const hasMore = visibleCount < matchingArticles.length;

  return (
    <main className="bg-ivory text-[#191a18]">
      <section className="px-4 pb-16 pt-28 sm:px-7 sm:pb-18 sm:pt-32 lg:px-10 lg:pb-20 lg:pt-36">
        <div className="mx-auto max-w-[1380px]">
          <div className="mb-8 flex flex-col justify-between gap-5 sm:mb-10 sm:flex-row sm:items-end">
            <div className="ml-auto w-full text-right">
              <p className="mb-3 font-[family-name:var(--font-playfair)] text-2xl sm:text-[1.75rem] md:text-3xl font-normal uppercase tracking-[0.06em] text-[#191919]">Studio Cave Journal</p>
              <h1 className="ml-auto max-w-3xl font-sans text-4xl font-bold leading-[1.06] tracking-[-0.04em] sm:text-5xl lg:text-[3.35rem]">Ideas for building<br className="hidden sm:block" /> <span className="text-taupe">a more considered space.</span></h1>
            </div>
          </div>

          {selectedCategory === "All" && featured && <article className="relative isolate min-h-[560px] overflow-hidden bg-nude sm:min-h-[610px] lg:min-h-[640px]">
            <div className="absolute inset-y-0 right-0 w-full sm:w-[58%]">
              <Image src={featured.image} alt={featured.imageAlt} fill priority sizes="(max-width: 640px) 100vw, 58vw" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent sm:bg-gradient-to-r sm:from-black/15 sm:via-transparent sm:to-transparent" />
            </div>
            <div className="absolute inset-x-4 bottom-4 top-4 flex items-center sm:inset-y-[9%] sm:left-[7%] sm:right-auto sm:w-[52%] lg:left-[9%] lg:w-[48%]">
              <div className="w-full bg-[#f8f8f7] px-6 py-8 shadow-2xl sm:min-h-[470px] sm:px-9 sm:py-10 lg:px-12 lg:py-14">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[9px] font-bold uppercase tracking-[0.18em] text-[#686a64] sm:text-[10px]">
                  <span>{featured.category}</span><span aria-hidden="true">•</span><time dateTime={featured.publishedAt}>{formatArticleDate(featured.publishedAt)}</time>
                </div>
                <span className="mt-5 block h-[2px] w-14 bg-[#c96e64]" />
                <h2 className="mt-6 max-w-xl text-3xl font-semibold leading-[1.12] tracking-[-0.035em] sm:text-4xl lg:text-[42px]">{featured.title}</h2>
                <p className="mt-3 text-xs text-[#777872]">By <span className="font-semibold text-[#41433e]">{featured.author}</span></p>
                <p className="mt-5 max-w-lg text-sm leading-6 text-[#5f605d] sm:text-base sm:leading-7">{featured.description}</p>
                <div className="mt-7 flex flex-wrap items-center justify-between gap-5 border-t border-black/10 pt-5">
                  <span className="flex items-center gap-2 text-xs text-[#777872]"><Clock3 size={14} />{featured.readTime}</span>
                  <Link href={`/blog/${featured.slug}`} className="group inline-flex items-center text-xs font-bold uppercase tracking-[0.13em] text-[#c76f77] transition-colors hover:text-[#9e4f59]">Read more</Link>
                </div>
              </div>
            </div>
          </article>}
        </div>
      </section>

      <section className="bg-white px-4 pb-20 sm:px-7 lg:px-10 lg:pb-28" aria-labelledby="latest-articles">
        <div className="mx-auto max-w-[1720px]">
          <div className="mb-10 flex items-end justify-between border-b border-[#191a18]/15 pb-6 sm:mb-12">
            <div className="relative top-2"><p className="relative top-2 mb-6 font-[family-name:var(--font-playfair)] text-2xl sm:text-[1.75rem] md:text-3xl font-normal uppercase tracking-[0.06em] text-[#191919]">Browse and read the latest stuffs</p><h2 id="latest-articles" className="text-2xl font-semibold tracking-tight sm:text-3xl">LATEST STORIES</h2></div>
            <span className="text-xs text-[#777872]">
              {matchingArticles.length} {matchingArticles.length === 1 ? "article" : "articles"}
            </span>
          </div>
          <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter articles by category">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={selectedCategory === category}
                onClick={() => {
                  setSelectedCategory(category);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`border px-4 py-2.5 text-[9px] font-semibold uppercase tracking-[0.15em] transition-colors sm:text-[10px] ${selectedCategory === category ? "border-walnut bg-walnut text-ivory" : "border-taupe/45 bg-white text-[#555750] hover:border-walnut hover:text-walnut"}`}
              >
                {category}
              </button>
            ))}
          </div>
          <div className="grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-16">
            {articles.map((article, index) => (
              <article key={article.slug} className="group min-w-0">
                <Link href={`/blog/${article.slug}`} className="relative block aspect-[1.38] overflow-hidden bg-[#e5e3dd]" aria-label={`Read ${article.title}`}>
                  <Image src={article.image} alt={article.imageAlt} fill priority={index < 2} sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                </Link>
                <div className="relative z-10 -mt-7 w-[88%] bg-white pb-1 pt-4 pr-4 sm:-mt-8 sm:pt-5 sm:pr-5">
                  <h3 className="text-xl font-bold leading-[1.2] tracking-[-0.02em] text-[#162432] sm:text-[22px]">
                    <Link href={`/blog/${article.slug}`} className="transition-colors hover:text-[#c76f77]">{article.title}</Link>
                  </h3>
                  <div className="mt-4 flex flex-nowrap items-center gap-x-2 whitespace-nowrap text-[8px] font-bold uppercase tracking-[0.07em] text-[#6d747a] sm:text-[10px] sm:tracking-[0.1em]">
                    <time dateTime={article.publishedAt}>{formatArticleDate(article.publishedAt)}</time>
                    <span aria-hidden="true">·</span>
                    <span>{formatCategory(article.category)}</span>
                  </div>
                  <span className="mt-4 block h-[2px] w-10 bg-[#c96e64]" />
                  <p className="mt-4 line-clamp-3 text-sm leading-6 text-[#606970]">{article.description}</p>
                  <Link href={`/blog/${article.slug}`} className="mt-4 inline-flex items-center text-[10px] font-bold uppercase tracking-[0.17em] text-[#c76f77] transition-colors hover:text-[#9e4f59]">Read more</Link>
                </div>
                <span className="sr-only">Article {index + 1}</span>
              </article>
            ))}
          </div>
          {articles.length === 0 && <p className="py-12 text-center text-sm text-[#777872]">No published articles in this category yet.</p>}
          {hasMore && <div className="mt-14 flex justify-center"><button type="button" onClick={() => setVisibleCount((count) => Math.min(count + PAGE_SIZE, matchingArticles.length))} className="inline-flex items-center gap-3 border border-walnut/50 px-6 py-4 text-[10px] font-bold uppercase tracking-[0.18em] transition-colors hover:bg-walnut hover:text-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-walnut">Load more articles</button></div>}
        </div>
      </section>

      <section id="blog-cta" className="bg-nude px-5 py-16 text-[#171815] sm:px-8 sm:py-20">
        <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-7 sm:flex-row sm:items-end">
          <div><p className="mb-3 font-[family-name:var(--font-playfair)] text-2xl sm:text-[1.75rem] md:text-3xl font-normal uppercase tracking-[0.06em] text-[#191919]">Planning a project?</p><h2 className="max-w-2xl text-3xl font-medium leading-tight tracking-[-0.03em] sm:text-4xl">Let’s turn your ideas into a space that works.</h2></div>
          <Link href="/#contact" className="inline-flex w-fit items-center border border-walnut/50 bg-walnut px-5 py-4 text-[10px] font-bold uppercase tracking-[0.16em] text-ivory transition-colors hover:bg-walnut-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-walnut">Talk to Studio Cave</Link>
        </div>
      </section>
    </main>
  );
}
