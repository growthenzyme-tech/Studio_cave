import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Clock3 } from "lucide-react";
import Footer from "@/components/Footer";
import ArticleShare from "@/components/blog/ArticleShare";
import { BLOG_ARTICLES, getArticleBySlug } from "@/data/blog";

type ArticlePageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return BLOG_ARTICLES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return { title: "Article not found | Studio Cave" };

  return {
    title: article.title,
    description: article.description,
    keywords: article.keywords,
    authors: [{ name: article.author }],
    alternates: { canonical: `/blog/${article.slug}` },
    openGraph: {
      title: article.title,
      description: article.description,
      url: `/blog/${article.slug}`,
      type: "article",
      authors: [article.author],
      publishedTime: new Date(`${article.publishedAt}T12:00:00Z`).toISOString(),
      images: [{ url: article.image, alt: article.imageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.description,
      images: [{ url: article.image, alt: article.imageAlt }],
    },
  };
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00`));
}

function formatCategory(category: string) {
  return category === "Construction & Project Management"
    ? "Project Construction"
    : category;
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  const moreArticles = BLOG_ARTICLES.filter((item) => item.slug !== article.slug).slice(0, 2);
  const sameCategoryArticles = BLOG_ARTICLES.filter(
    (item) => item.category === article.category && item.slug !== article.slug
  );
  const relatedArticles = sameCategoryArticles.slice(0, 3);

  return <>
    <main className="bg-[#f5f4f0] text-[#191a18]">
      <article>
        <header className="pb-0 pt-32 sm:pt-40">
          <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:grid lg:grid-cols-[minmax(0,1fr)_240px] lg:gap-20">
            <div className="min-w-0">
              <Link href="/blog" className="mb-9 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.17em] text-[#686a64] transition-colors hover:text-[#191a18]"><ArrowLeft size={14} /> All articles</Link>
              <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#777872]"><span>{article.category}</span><span>·</span><time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time><span>·</span><span className="inline-flex items-center gap-1.5"><Clock3 size={13} />{article.readTime}</span></div>
              <h1 className="max-w-4xl font-sans text-4xl font-bold leading-[1.06] tracking-[-0.04em] sm:text-5xl lg:text-[3.35rem]">{article.title}</h1>
              <p className="mt-4 text-xs text-[#777872]">By <span className="font-semibold text-[#41433e]">{article.author}</span></p>
              <p className="mt-6 max-w-3xl text-base leading-7 text-[#62635d] sm:text-lg sm:leading-8">{article.description}</p>
            </div>
            <div aria-hidden="true" className="hidden lg:block" />
          </div>
        </header>

        <div className="mx-auto grid max-w-[1180px] gap-10 px-5 pb-12 pt-4 sm:px-8 sm:pb-16 lg:grid-cols-[minmax(0,1fr)_240px] lg:gap-20 lg:pb-20">
          <div className="min-w-0">
            <figure className="relative mb-10 aspect-[1.5] w-full overflow-hidden bg-[#e4e2dc] lg:aspect-[2.05]">
              <Image src={article.image} alt={article.imageAlt} fill priority sizes="(max-width: 1024px) 100vw, 70vw" className="object-cover" />
            </figure>
            <p className="mb-10 border-l-2 border-[#c96e64] pl-5 text-justify text-lg leading-8 text-[#3e403b] sm:text-xl sm:leading-9">{article.intro}</p>
            <div className="space-y-10 sm:space-y-12">
              {article.sections.map((section, sectionIndex) => <section key={section.heading}>
                <h2 className="mb-4 text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">{section.heading}</h2>
                <div className="space-y-4 text-justify text-[15px] leading-7 text-[#5d5f59] sm:text-base sm:leading-8">
                  {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                </div>
                {article.contentImages.filter((image) => image.afterSection === sectionIndex).map((image) => (
                  <figure key={image.src} className="mt-7">
                    <div className="relative aspect-[1.8] w-full overflow-hidden bg-[#e4e2dc]">
                      <Image src={image.src} alt={image.alt} fill sizes="(max-width: 1024px) 100vw, 70vw" className="object-cover" />
                    </div>
                    <figcaption className="mt-2 text-xs leading-5 text-[#777872]">{image.caption}</figcaption>
                  </figure>
                ))}
              </section>)}
            </div>
            <div className="mt-12 pt-2">
              <p className="mb-3 text-[9px] font-bold uppercase tracking-[0.2em] text-[#777872]">Related topics</p>
              <ul className="flex flex-wrap gap-2">{article.keywords.map((keyword) => {
                const keywordMatch = BLOG_ARTICLES.find((item) =>
                  item.slug !== article.slug && item.keywords.some((itemKeyword) => itemKeyword.toLowerCase() === keyword.toLowerCase())
                );
                const categoryMatch = BLOG_ARTICLES.find((item) =>
                  item.slug !== article.slug && item.category === article.category
                );
                const relatedArticle = keywordMatch ?? categoryMatch;
                return <li key={keyword} className="border border-[#191a18]/15 text-[10px] text-[#62635d] transition-colors hover:border-[#c96e64] hover:text-[#9e4f59]">
                  <Link href={relatedArticle ? `/blog/${relatedArticle.slug}` : "/blog"} className="block px-3 py-2">{keyword}</Link>
                </li>;
              })}</ul>
            </div>
          </div>
          <aside className="h-fit pt-2 lg:sticky lg:top-28 lg:pt-0">
            <p className="mb-4 text-[9px] font-bold uppercase tracking-[0.19em] text-[#777872]">Need a project partner?</p>
            <p className="text-sm leading-6 text-[#62635d]">Studio Cave brings architecture, interiors and construction together from the first brief to final handover.</p>
            <Link href="/#contact" className="mt-5 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em]">Discuss your project <ArrowUpRight size={14} /></Link>
            {relatedArticles.length > 0 && <section className="mt-8 pt-2" aria-labelledby="related-category">
              <h2 id="related-category" className="mb-4 text-[9px] font-bold uppercase tracking-[0.19em] text-[#777872]">{sameCategoryArticles.length > 0 ? `More in ${formatCategory(article.category)}` : "Related articles"}</h2>
              <div className="space-y-4">
                {relatedArticles.map((item) => <article key={item.slug} className="group border border-[#191a18]/10 bg-white p-2.5">
                  <Link href={`/blog/${item.slug}`} className="relative mb-3 block aspect-[1.65] overflow-hidden bg-[#e4e2dc]" aria-label={`Read ${item.title}`}>
                    <Image src={item.image} alt={item.imageAlt} fill sizes="240px" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                  </Link>
                  <time dateTime={item.publishedAt} className="text-[9px] font-semibold uppercase tracking-[0.1em] text-[#777872]">{formatDate(item.publishedAt)}</time>
                  <h3 className="mt-1.5 text-sm font-semibold leading-5 text-[#191a18]"><Link href={`/blog/${item.slug}`} className="transition-colors group-hover:text-[#9e4f59]">{item.title}</Link></h3>
                  <Link href={`/blog/${item.slug}`} className="mt-2 inline-block text-[9px] font-bold uppercase tracking-[0.14em] text-[#c76f77]">Read article</Link>
                </article>)}
              </div>
            </section>}
            <ArticleShare title={article.title} description={article.description} />
          </aside>
        </div>
      </article>

      <section className="bg-white px-5 py-14 sm:px-8 sm:py-20" aria-labelledby="more-articles">
        <div className="mx-auto max-w-[1180px]">
          <div className="mb-8 flex items-end justify-between border-b border-black/10 pb-4"><div><p className="mb-2 text-[9px] font-bold uppercase tracking-[0.19em] text-[#777872]">Keep exploring</p><h2 id="more-articles" className="text-2xl font-semibold tracking-tight">More from the journal</h2></div><Link href="/blog" className="hidden items-center gap-2 text-[10px] font-bold uppercase tracking-[0.13em] sm:inline-flex">All articles <ArrowUpRight size={14} /></Link></div>
          <div className="grid gap-x-10 gap-y-12 md:grid-cols-2 md:gap-x-8 lg:gap-x-12">
            {moreArticles.map((item) => <article key={item.slug} className="group min-w-0">
              <Link href={`/blog/${item.slug}`} className="relative block aspect-[1.42] overflow-hidden bg-[#e4e2dc]" aria-label={`Read ${item.title}`}>
                <Image src={item.image} alt={item.imageAlt} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
              </Link>
              <div className="relative z-10 -mt-8 w-[88%] bg-white pb-1 pt-5 sm:pt-6">
                <h3 className="text-xl font-bold leading-[1.2] tracking-[-0.02em] text-[#162432] sm:text-2xl"><Link href={`/blog/${item.slug}`} className="transition-colors hover:text-[#c76f77]">{item.title}</Link></h3>
                <div className="mt-4 flex flex-nowrap items-center gap-x-2 whitespace-nowrap text-[8px] font-bold uppercase tracking-[0.07em] text-[#6d747a] sm:text-[10px] sm:tracking-[0.1em]"><time dateTime={item.publishedAt}>{formatDate(item.publishedAt)}</time><span aria-hidden="true">·</span><span>{formatCategory(item.category)}</span></div>
                <span className="mt-4 block h-[2px] w-12 bg-[#c96e64]" />
                <p className="mt-4 text-sm leading-6 text-[#606970]">{item.description}</p>
                <Link href={`/blog/${item.slug}`} className="mt-4 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.17em] text-[#c76f77] transition-colors hover:text-[#9e4f59]">Read more <ArrowUpRight size={14} /></Link>
              </div>
            </article>)}
          </div>
        </div>
      </section>
    </main>
    <Footer />
  </>;
}
