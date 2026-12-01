import { BLOG_ARTICLES, type BlogArticle } from "@/data/blog";

type FirestoreValue = Record<string, unknown>;

function decodeValue(value: FirestoreValue): unknown {
  if ("stringValue" in value) return value.stringValue;
  if ("booleanValue" in value) return value.booleanValue;
  if ("integerValue" in value) return Number(value.integerValue);
  if ("doubleValue" in value) return Number(value.doubleValue);
  if ("timestampValue" in value) return value.timestampValue;
  if ("nullValue" in value) return null;
  if ("arrayValue" in value) {
    const values = (value.arrayValue as { values?: FirestoreValue[] } | undefined)?.values ?? [];
    return values.map(decodeValue);
  }
  if ("mapValue" in value) {
    const fields = (value.mapValue as { fields?: Record<string, FirestoreValue> } | undefined)?.fields ?? {};
    return Object.fromEntries(Object.entries(fields).map(([key, field]) => [key, decodeValue(field)]));
  }
  return undefined;
}

type SortableBlogArticle = BlogArticle & {
  createdAt?: number;
  updatedAt?: number;
};

function articleFromDocument(document: {
  createTime?: string;
  updateTime?: string;
  fields?: Record<string, FirestoreValue>;
}): SortableBlogArticle | null {
  const fields = Object.fromEntries(
    Object.entries(document.fields ?? {}).map(([key, value]) => [key, decodeValue(value)])
  ) as Record<string, unknown>;

  if (typeof fields.slug !== "string" || typeof fields.title !== "string") return null;

  const sections = Array.isArray(fields.sections) ? fields.sections : [];
  const contentImages = Array.isArray(fields.contentImages) ? fields.contentImages : [];
  const createdAt =
    typeof fields.createdAt === "number"
      ? fields.createdAt
      : document.createTime
        ? Date.parse(document.createTime)
        : 0;
  const updatedAt =
    typeof fields.updatedAt === "number"
      ? fields.updatedAt
      : document.updateTime
        ? Date.parse(document.updateTime)
        : 0;

  return {
    slug: fields.slug,
    title: fields.title,
    description: typeof fields.description === "string" ? fields.description : "",
    category: typeof fields.category === "string" ? fields.category : "Journal",
    author: typeof fields.author === "string" ? fields.author : "Studio Cave Editorial Team",
    publishedAt: typeof fields.publishedAt === "string" ? fields.publishedAt : new Date().toISOString().slice(0, 10),
    image: typeof fields.image === "string" ? fields.image : "/images/about-architecture-4k.webp",
    imageAlt: typeof fields.imageAlt === "string" ? fields.imageAlt : fields.title,
    readTime: typeof fields.readTime === "string" ? fields.readTime : "5 min read",
    keywords: Array.isArray(fields.keywords) ? fields.keywords.filter((item): item is string => typeof item === "string") : [],
    intro: typeof fields.intro === "string" ? fields.intro : "",
    ...(typeof fields.closingParagraph === "string" && fields.closingParagraph.trim()
      ? { closingParagraph: fields.closingParagraph.trim() }
      : {}),
    createdAt,
    updatedAt,
    sections: sections
      .filter((item): item is { heading: string; paragraphs: unknown[]; images?: unknown[] } =>
        Boolean(item && typeof item === "object" && typeof (item as { heading?: unknown }).heading === "string" && Array.isArray((item as { paragraphs?: unknown }).paragraphs))
      )
      .map((item) => ({
        heading: item.heading,
        paragraphs: item.paragraphs.filter((p): p is string => typeof p === "string"),
        ...(Array.isArray(item.images)
          ? {
              images: item.images
                .filter((img): img is { src: string; alt?: unknown; caption?: unknown } =>
                  Boolean(img && typeof img === "object" && typeof (img as { src?: unknown }).src === "string")
                )
                .map((img) => ({
                  src: img.src,
                  alt: typeof img.alt === "string" ? img.alt : item.heading,
                  caption: typeof img.caption === "string" ? img.caption : "",
                })),
            }
          : {}),
      })),
    contentImages: contentImages.filter((item): item is { afterSection: number; src: string; alt: string; caption: string } =>
      Boolean(item && typeof item === "object" && typeof (item as { src?: unknown }).src === "string")
    ),
  };
}

export async function getPublishedArticles(): Promise<BlogArticle[]> {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!projectId || !apiKey) return BLOG_ARTICLES;

  const endpoint = new URL(
    `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:runQuery`
  );
  endpoint.searchParams.set("key", apiKey);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      cache: "no-store",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: "blogs" }],
          where: {
            fieldFilter: {
              field: { fieldPath: "published" },
              op: "EQUAL",
              value: { booleanValue: true },
            },
          },
          limit: 200,
        },
      }),
    });

    if (!response.ok) return BLOG_ARTICLES;
    const rows = await response.json() as {
      document?: {
        createTime?: string;
        updateTime?: string;
        fields?: Record<string, FirestoreValue>;
      };
    }[];
    return rows
      .flatMap((row) => row.document ? [articleFromDocument(row.document)] : [])
      .filter((article): article is SortableBlogArticle => article !== null)
      .sort(
        (a, b) =>
          b.publishedAt.localeCompare(a.publishedAt) ||
          (b.createdAt ?? 0) - (a.createdAt ?? 0) ||
          (b.updatedAt ?? 0) - (a.updatedAt ?? 0)
      );
  } catch {
    return BLOG_ARTICLES;
  }
}

export async function getPublishedArticleBySlug(slug: string) {
  const articles = await getPublishedArticles();
  return articles.find((article) => article.slug === slug);
}
