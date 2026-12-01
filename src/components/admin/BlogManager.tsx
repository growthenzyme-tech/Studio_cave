"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { deleteDoc, doc, getDoc, getDocs, collection, writeBatch } from "firebase/firestore";
import type { UploadTask } from "firebase/storage";
import { BLOG_ARTICLES, formatArticleDate, type BlogArticle } from "@/data/blog";
import { db } from "@/lib/firebase/client";
import { uploadArticleImage } from "@/lib/firebase/image-upload";
import BlogSectionsEditor, {
  createBlankSection,
  hydrateEditorSections,
  type EditorSection,
} from "@/components/admin/BlogSectionsEditor";

type ManagedArticle = BlogArticle & { published: boolean; createdAt?: number; updatedAt?: number };
type Draft = Omit<ManagedArticle, "createdAt" | "updatedAt" | "sections"> & {
  sections: EditorSection[];
};

const categories = [
  "Architecture & Planning",
  "Interior Design",
  "Construction & Project Management",
  "Turnkey Solutions",
];

function createBlankDraft(): Draft {
  return {
    slug: "",
    title: "",
    description: "",
    category: categories[0],
    author: "Studio Cave Editorial Team",
    publishedAt: new Date().toISOString().slice(0, 10),
    image: "",
    imageAlt: "",
    readTime: "5 min read",
    contentImages: [],
    keywords: [],
    intro: "",
    closingParagraph: "",
    sections: [createBlankSection(), createBlankSection(), createBlankSection()],
    published: false,
  };
}

function toSlug(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function fetchManagedPosts(): Promise<ManagedArticle[]> {
  const snapshot = await getDocs(collection(db, "blogs"));
  const loaded = snapshot.docs.map((postDoc) => ({
    ...postDoc.data(),
    slug: postDoc.id,
  }) as ManagedArticle);
  loaded.sort((a, b) =>
    (b.createdAt ?? Date.parse(b.publishedAt)) - (a.createdAt ?? Date.parse(a.publishedAt)) ||
    b.publishedAt.localeCompare(a.publishedAt)
  );
  return loaded;
}

function readStoredDraft(storageKey: string, expectedSlug: string | null) {
  if (typeof window === "undefined") return null;
  try {
    const saved = localStorage.getItem(storageKey);
    if (!saved) return null;
    const parsed = JSON.parse(saved) as { draft?: Draft; editingSlug?: string | null };
    if (parsed.draft && (!expectedSlug || (parsed.editingSlug ?? null) === expectedSlug)) {
      const hasAnySectionContent = (parsed.draft.sections ?? []).some(
        (s) => Boolean(s.heading?.trim()) || (s.paragraphs ?? []).some((p) => Boolean(p?.trim())) || (s.images ?? []).length > 0
      );
      const isEmptyNewDraft =
        !expectedSlug &&
        !parsed.draft.title?.trim() &&
        !parsed.draft.description?.trim() &&
        !parsed.draft.intro?.trim() &&
        !parsed.draft.image?.trim() &&
        !hasAnySectionContent;
      if (isEmptyNewDraft) return null;

      const sections = hydrateEditorSections(parsed.draft.sections, parsed.draft.contentImages);
      if (!expectedSlug && !parsed.editingSlug && !hasAnySectionContent) {
        while (sections.length < 3) {
          sections.push(createBlankSection());
        }
      }

      return {
        draft: {
          ...parsed.draft,
          sections,
        },
        editingSlug: parsed.editingSlug ?? null,
      };
    }
  } catch {
    return null;
  }
  return null;
}

type BlogManagerView = "dashboard" | "list" | "manage" | "editor";

export default function BlogManager({ adminUid, view = "manage", editSlug }: { adminUid: string; view?: BlogManagerView; editSlug?: string }) {
  const router = useRouter();
  const draftStorageKey = `studio-cave-blog-draft:${adminUid}:${editSlug || "new"}`;
  const [posts, setPosts] = useState<ManagedArticle[]>([]);
  const initialStored = view === "editor" && !editSlug && adminUid
    ? readStoredDraft(draftStorageKey, null)
    : null;
  const [draft, setDraft] = useState<Draft>(() => initialStored?.draft ?? createBlankDraft());
  const [editingSlug, setEditingSlug] = useState<string | null>(() => initialStored?.editingSlug ?? null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingSections, setUploadingSections] = useState(false);
  const [uploadPhase, setUploadPhase] = useState<"optimizing" | "uploading">("uploading");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadName, setUploadName] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const restoredDraftKey = useRef(view === "editor" && !editSlug && adminUid ? draftStorageKey : "");
  const skipNextAutosave = useRef(false);
  const uploadTaskRef = useRef<UploadTask | null>(null);
  const submitModeRef = useRef<"draft" | "publish">("draft");

  const publishedCount = useMemo(() => posts.filter((post) => post.published).length, [posts]);
  const recentlyUpdated = useMemo(() => posts.slice(0, 5), [posts]);

  const loadPosts = async () => {
    setLoading(true);
    setError("");
    try {
      setPosts(await fetchManagedPosts());
    } catch {
      setError("Could not load blog posts. Check the Firestore rules and Firebase configuration.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetchManagedPosts()
      .then((loaded) => {
        if (!active) return;
        setPosts(loaded);
        if (view === "editor" && editSlug && adminUid && restoredDraftKey.current !== draftStorageKey) {
          const post = loaded.find((item) => item.slug === editSlug);
          if (post) {
            const restored = readStoredDraft(draftStorageKey, post.slug);
            const initialDraft: Draft = {
              ...post,
              sections: hydrateEditorSections(post.sections, post.contentImages),
              contentImages: post.contentImages ?? [],
              keywords: post.keywords ?? [],
            };
            skipNextAutosave.current = true;
            setDraft(restored?.draft ?? initialDraft);
            setEditingSlug(restored ? restored.editingSlug : post.slug);
            restoredDraftKey.current = draftStorageKey;
          }
        }
      })
      .catch(() => {
        if (active) {
          setError("Could not load blog posts. Check the Firestore rules and Firebase configuration.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [adminUid, draftStorageKey, editSlug, view]);

  useEffect(() => {
    if (view !== "editor" || !adminUid || restoredDraftKey.current !== draftStorageKey) return;
    if (skipNextAutosave.current) {
      skipNextAutosave.current = false;
      return;
    }
    try { localStorage.setItem(draftStorageKey, JSON.stringify({ draft, editingSlug })); } catch { }
  }, [adminUid, draft, draftStorageKey, editingSlug, view]);

  const updateDraft = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const startNew = () => {
    setDraft(createBlankDraft());
    setEditingSlug(null);
    setMessage("");
    setError("");
  };

  const startEdit = (post: ManagedArticle) => {
    setDraft({
      ...post,
      sections: hydrateEditorSections(post.sections, post.contentImages),
      contentImages: post.contentImages ?? [],
      keywords: post.keywords ?? [],
    });
    setEditingSlug(post.slug);
    setMessage("");
    setError("");
    document.getElementById("blog-editor")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const uploadImage = async (file: File, onUploaded: (url: string) => void) => {
    setUploadingImage(true);
    setUploadPhase("optimizing");
    setUploadProgress(0);
    setUploadName(file.name);
    setUploadError("");
    setError("");
    setMessage("");

    try {
      const url = await uploadArticleImage(file, adminUid, {
        onPhase: (phase, label) => {
          setUploadPhase(phase);
          setUploadName(label);
        },
        onProgress: setUploadProgress,
        onTaskCreated: (task) => {
          uploadTaskRef.current = task;
        },
      });
      onUploaded(url);
      setUploadError("");
      setMessage("Image uploaded.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Image upload failed.";
      setUploadError(msg);
      setError(msg);
    } finally {
      uploadTaskRef.current = null;
      setUploadingImage(false);
    }
  };

  const savePost = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (uploadingImage || uploadingSections) {
      setError("Wait for all image uploads to finish before saving.");
      return;
    }
    setSaving(true);
    setError("");
    setMessage("");
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const publish = submitter?.value ? submitter.value === "publish" : submitModeRef.current === "publish";

    const slug = toSlug(draft.slug || draft.title);
    const cleanEditorSections: EditorSection[] = draft.sections
      .map((section) => ({
        id: section.id,
        heading: section.heading.trim(),
        paragraphs: section.paragraphs.map((paragraph) => paragraph.trim()).filter(Boolean),
        images: section.images
          .filter((img) => img.src.trim())
          .map((img) => ({
            id: img.id,
            src: img.src.trim(),
            alt: img.alt.trim() || section.heading.trim() || draft.title.trim() || "Article image",
            caption: (img.caption ?? "").trim(),
          })),
      }))
      .filter((section) => section.heading && section.paragraphs.length > 0);

    if (!draft.title.trim()) {
      setError("Add a title before saving this article.");
      setSaving(false);
      return;
    }
    if (!slug) {
      setError("Add a valid URL slug for this article.");
      setSaving(false);
      return;
    }
    if (!draft.description.trim()) {
      setError("Add a short description before saving this article.");
      setSaving(false);
      return;
    }
    if (!draft.image.trim()) {
      setError("Add a featured image URL or upload a featured image.");
      setSaving(false);
      return;
    }
    if (!draft.intro.trim()) {
      setError("Add an introduction before saving this article.");
      setSaving(false);
      return;
    }
    if (cleanEditorSections.length === 0) {
      setError("Add at least one section with both a heading and a paragraph before saving.");
      setSaving(false);
      return;
    }

    const now = Date.now();
    const existingCreatedAt = editingSlug
      ? posts.find((post) => post.slug === editingSlug)?.createdAt
      : undefined;

    const syncedContentImages = cleanEditorSections.flatMap((section, sectionIndex) =>
      section.images.map((img) => ({
        afterSection: sectionIndex,
        src: img.src,
        alt: img.alt,
        caption: img.caption,
      }))
    );

    // Build an explicit payload without undefined values so Firestore writeBatch never rejects it.
    const article: ManagedArticle = {
      slug,
      title: draft.title.trim(),
      description: draft.description.trim(),
      category: draft.category || categories[0],
      author: draft.author.trim() || "Studio Cave Editorial Team",
      publishedAt: draft.publishedAt || new Date().toISOString().slice(0, 10),
      image: draft.image.trim(),
      imageAlt: draft.imageAlt.trim() || draft.title.trim(),
      readTime: draft.readTime.trim() || "5 min read",
      intro: draft.intro.trim(),
      closingParagraph: (draft.closingParagraph ?? "").trim(),
      keywords: draft.keywords.map((keyword) => keyword.trim()).filter(Boolean),
      sections: cleanEditorSections.map((section) => ({
        heading: section.heading,
        paragraphs: section.paragraphs,
        images: section.images.map((img) => ({
          src: img.src,
          alt: img.alt,
          caption: img.caption,
        })),
      })),
      contentImages: syncedContentImages,
      published: publish,
      createdAt: typeof existingCreatedAt === "number" ? existingCreatedAt : now,
      updatedAt: now,
    };

    const payloadBytes = new Blob([JSON.stringify(article)]).size;
    if (payloadBytes > 950_000) {
      setError("This article with its inline images exceeds Firestore's 1 MB document limit. Remove an image or use external image URLs.");
      setSaving(false);
      return;
    }

    try {
      const existing = await getDoc(doc(db, "blogs", slug));
      const isCurrentSiteSlug = BLOG_ARTICLES.some((post) => post.slug === slug && post.slug !== editingSlug);
      if ((existing.exists() && editingSlug !== slug) || (isCurrentSiteSlug && editingSlug !== slug)) {
        setError("That URL slug is already in use. Choose a unique slug.");
        setSaving(false);
        return;
      }
      const batch = writeBatch(db);
      batch.set(doc(db, "blogs", slug), article);
      if (editingSlug && editingSlug !== slug) batch.delete(doc(db, "blogs", editingSlug));
      await batch.commit();
      if (!editSlug || article.published) {
        skipNextAutosave.current = true;
        try { localStorage.removeItem(draftStorageKey); } catch { }
      }
      setMessage(article.published ? "Article published." : "Draft saved.");
      if (article.published) {
        router.push("/admin/blogs");
        return;
      }
      setEditingSlug(slug);
      setDraft({ ...article, sections: cleanEditorSections });
      await loadPosts();
    } catch (saveError) {
      const code = (saveError as { code?: string }).code;
      if (code === "permission-denied") {
        setError("Firestore denied this save. Confirm the signed-in account has role: admin and publish the current firestore.rules.");
      } else {
        setError(`Could not save the article${code ? ` (${code})` : ""}. Check your connection and Firebase configuration, then try again.`);
      }
    } finally {
      setSaving(false);
    }
  };

  const deletePost = async (post: ManagedArticle) => {
    if (!window.confirm(`Delete ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œ${post.title}ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â? This cannot be undone.`)) return;
    setError("");
    setMessage("");
    try {
      await deleteDoc(doc(db, "blogs", post.slug));
      if (editingSlug === post.slug) startNew();
      setMessage("Article deleted.");
      await loadPosts();
    } catch {
      setError("Could not delete the article. Check your Firestore security rules.");
    }
  };

  const inputClass = "mt-1.5 w-full border border-[#191a18]/20 bg-white px-3.5 py-3 text-sm text-[#191a18] outline-none transition focus:border-[#c96e64]";
  const labelClass = "block text-[10px] font-bold uppercase tracking-[0.14em] text-[#191a18]";

  const renderFeedback = (announce = false) => (
    <>
      {error && (
        <p role={announce ? "alert" : undefined} className="border border-[#e5c8c5] bg-[#fbefed] p-3 text-xs leading-5 text-[#99443d]">
          {error}
        </p>
      )}
      {message && (
        <p role={announce ? "status" : undefined} className="border border-[#c96e64]/40 bg-[#fdf5f4] p-3 text-xs font-medium leading-5 text-[#9e4f59]">
          {message}
        </p>
      )}
    </>
  );

  const renderPostSummary = (post: ManagedArticle) => (
    <div className="flex min-w-0 items-start gap-4">
      <img
        src={post.image || "/images/about-architecture-4k.webp"}
        alt={post.imageAlt || post.title}
        className="h-16 w-24 shrink-0 border border-[#191a18]/12 bg-[#e5e3dd] object-cover sm:h-20 sm:w-28"
      />
      <div className="min-w-0">
        <p className="truncate text-sm font-bold tracking-[-0.015em] text-[#162432]">{post.title}</p>
        <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[#6d747a]">
          {formatArticleDate(post.publishedAt)} · {post.category} · {post.author || "Studio Cave Editorial Team"}
        </p>
        <span className={`mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] ${post.published ? "border border-[#c96e64]/35 bg-[#fdf5f4] text-[#9e4f59]" : "border border-[#191a18]/15 bg-[#f5f4f0] text-[#606970]"}`}>
          <span className={`h-1.5 w-1.5 ${post.published ? "bg-[#c96e64]" : "bg-[#8a8a82]"}`} aria-hidden="true" />
          {post.published ? "Published" : "Draft"}
        </span>
      </div>
    </div>
  );

  return (
    <div className={`mt-8 grid gap-8 ${view === "manage" ? "lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.85fr)]" : "grid-cols-1"}`}>
      <section className={`space-y-5 ${view === "editor" ? "hidden" : ""}`}>
        {view !== "list" && <div className="grid gap-4 sm:grid-cols-3">
          {[
            ["Total posts", posts.length, "border-[#20211f] bg-[#20211f] text-white", "text-white", "text-white/65", "bg-[#c96e64]"],
            ["Published", publishedCount, "border-[#191a18]/12 bg-white text-[#191a18]", "text-[#162432]", "text-[#6d747a]", "bg-[#c96e64]"],
            ["Drafts", posts.length - publishedCount, "border-[#191a18]/12 bg-white text-[#191a18]", "text-[#162432]", "text-[#6d747a]", "bg-[#6d747a]"],
          ].map(([label, count, cardStyle, countStyle, labelStyle, barStyle]) => (
            <div key={String(label)} className={`border p-5 ${cardStyle}`}>
              <div className="flex items-center justify-between">
                <p className={`text-[10px] font-bold uppercase tracking-[0.16em] ${labelStyle}`}>{label}</p>
                <span className={`h-[2px] w-7 ${barStyle}`} aria-hidden="true" />
              </div>
              <p className={`mt-3 text-3xl font-bold tracking-[-0.03em] ${countStyle}`}>{count}</p>
            </div>
          ))}
        </div>}

        {view !== "list" && <section className="border border-[#191a18]/12 bg-white p-5 sm:p-6" aria-labelledby="recent-posts-title">
          <div className="flex items-end justify-between gap-3 border-b border-[#191a18]/10 pb-4">
            <div>
              <p className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#c76f77]">
                <span className="h-[2px] w-5 bg-[#c96e64]" aria-hidden="true" />
                Overview
              </p>
              <h2 id="recent-posts-title" className="mt-1.5 text-lg font-bold tracking-[-0.02em] text-[#162432]">Latest blogs created</h2>
            </div>
            {view === "dashboard" ? <a href="/admin/blogs" className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#c76f77] transition-colors hover:text-[#9e4f59]">View all blogs</a> : <span className="text-xs text-[#6d747a]">Latest {recentlyUpdated.length}</span>}
          </div>
          {loading ? <p className="py-6 text-sm text-[#606970]">Loading recent posts…</p> : recentlyUpdated.length === 0 ? (
            <p className="py-6 text-sm leading-6 text-[#606970]">No blogs have been created yet. Create your first blog to see it here.</p>
          ) : (
            <ul className="mt-2 divide-y divide-[#191a18]/10">
              {recentlyUpdated.map((post) => <li key={post.slug} className="flex flex-wrap items-center justify-between gap-4 py-4">
                {renderPostSummary(post)}
                {view !== "dashboard" && <button type="button" onClick={() => startEdit(post)} className="shrink-0 border border-[#191a18]/25 bg-white px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#191a18] transition-colors hover:border-[#c96e64] hover:text-[#9e4f59]">Edit</button>}
              </li>)}
            </ul>
          )}
        </section>}

        {view !== "dashboard" && <section id="posts" className="scroll-mt-24 border border-[#191a18]/12 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#191a18]/10 pb-4">
            <div>
              <h2 className="text-lg font-bold tracking-[-0.02em] text-[#162432]">Blog posts</h2>
              <p className="mt-1 text-xs text-[#606970]">Published posts appear on the public journal.</p>
            </div>
            <div className="flex gap-2">

              <Link href="/admin/blogs/new" className="bg-[#191a18] px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.15em] text-white transition-colors hover:bg-[#c96e64]">Create New Blog</Link>
            </div>
          </div>

          {loading ? <p className="py-10 text-sm text-[#606970]">Loading posts…</p> : posts.length === 0 ? (
            <p className="py-10 text-sm text-[#606970]">No blog posts yet. Create a new blog to get started.</p>
          ) : (
            <div className="mt-2 divide-y divide-[#191a18]/10">
              {posts.map((post) => <article key={post.slug} className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                {renderPostSummary(post)}
                <div className="flex shrink-0 gap-2">
                  {view === "list" ? <Link href={`/admin/blogs/new?edit=${encodeURIComponent(post.slug)}`} className="border border-[#191a18]/25 bg-white px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#191a18] transition-colors hover:border-[#c96e64] hover:text-[#9e4f59]">Edit</Link> : <button type="button" onClick={() => startEdit(post)} className="border border-[#191a18]/25 bg-white px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#191a18] transition-colors hover:border-[#c96e64] hover:text-[#9e4f59]">Edit</button>}
                  <button type="button" onClick={() => void deletePost(post)} className="border border-[#e5c8c5] bg-white px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#9c4b42] transition-colors hover:bg-[#fbf1ef]">Delete</button>
                </div>
              </article>)}
            </div>
          )}
        </section>}
      </section>

      <section id="blog-editor" className={`h-fit scroll-mt-24 border border-[#191a18]/12 bg-white p-5 sm:p-6 ${view === "dashboard" || view === "list" ? "hidden" : ""}`}>
        <div className="mb-5 flex items-start justify-between gap-3 border-b border-[#191a18]/10 pb-4">
          <div>
            <p className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#c76f77]">
              <span className="h-[2px] w-5 bg-[#c96e64]" aria-hidden="true" />
              {editingSlug ? "Edit article" : "Create article"}
            </p>
            <h2 className="mt-1.5 text-lg font-bold tracking-[-0.02em] text-[#162432]">{editingSlug ? draft.title || "Update post" : "New blog post"}</h2>
          </div>
          {editingSlug && <button type="button" onClick={startNew} className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#6d747a] hover:text-[#191a18]">Cancel edit</button>}
        </div>

        {(error || message) && <div className="mb-4">{renderFeedback(true)}</div>}

        <form noValidate onSubmit={savePost} className="space-y-4">
          <label className={labelClass}>Title
            <input required value={draft.title} onChange={(event) => {
              const title = event.target.value;
              setDraft((current) => ({ ...current, title, slug: editingSlug ? current.slug : toSlug(title) }));
            }} className={inputClass} />
          </label>
          <label className={labelClass}>SEO URL slug
            <input required value={draft.slug} onChange={(event) => updateDraft("slug", toSlug(event.target.value))} className={inputClass} placeholder="modern-interior-design-ideas" />
            <span className="mt-1 block font-normal text-[#8a8a83]">/blog/{draft.slug || "your-article-slug"}</span>
          </label>
          <label className={labelClass}>Short description
            <textarea required rows={3} value={draft.description} onChange={(event) => updateDraft("description", event.target.value)} className={inputClass} />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>Category
              <select value={draft.category} onChange={(event) => updateDraft("category", event.target.value)} className={inputClass}>{categories.map((category) => <option key={category}>{category}</option>)}</select>
            </label>
            <label className={labelClass}>Author
              <input value={draft.author} onChange={(event) => updateDraft("author", event.target.value)} className={inputClass} />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>Published date
              <input type="date" value={draft.publishedAt} onChange={(event) => updateDraft("publishedAt", event.target.value)} className={inputClass} />
            </label>
            <label className={labelClass}>Read time
              <input value={draft.readTime} onChange={(event) => updateDraft("readTime", event.target.value)} className={inputClass} placeholder="5 min read" />
            </label>
          </div>
          <label className={labelClass}>Featured image URL
            <input
              value={draft.image.startsWith("data:") ? "" : draft.image}
              onChange={(event) => updateDraft("image", event.target.value)}
              className={inputClass}
              placeholder={draft.image.startsWith("data:") ? "Image uploaded" : "Paste an image URL or upload a file below"}
            />
          </label>
          <div className="space-y-3">
            <label className={`block border border-dashed border-[#191a18]/25 bg-[#f8f8f7] p-4 transition hover:border-[#c96e64] hover:bg-[#fdf5f4]/60 ${uploadingImage ? "cursor-wait opacity-70" : "cursor-pointer"}`}>
              <input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" disabled={uploadingImage} className="sr-only" onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) uploadImage(file, (url) => updateDraft("image", url));
                event.currentTarget.value = "";
              }} />
              <span className="flex flex-wrap items-center justify-between gap-3">
                <span>
                  <span className="block text-sm font-semibold text-[#162432]">{draft.image ? "Replace featured image" : "Choose a featured image"}</span>
                  <span className="mt-1 block text-xs text-[#606970]">JPG, PNG, WebP or GIF · under 10 MB</span>
                </span>
                <span className="bg-[#191a18] px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white">Browse files</span>
              </span>
            </label>
            {uploadingImage && <div className="border border-[#191a18]/12 bg-white p-4" role="status" aria-live="polite">
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="min-w-0 truncate font-medium text-[#191a18]">{uploadPhase === "optimizing" ? "Preparing image" : "Uploading image"}: {uploadName}</span>
                {uploadPhase === "uploading" && <span className="shrink-0 font-bold text-[#c76f77]">{uploadProgress}%</span>}
              </div>
              {uploadPhase === "optimizing" ? <div className="mt-3 flex items-center gap-2 text-xs text-[#606970]"><span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#e5e3dd] border-t-[#c96e64]" />Reducing the file size for a faster upload…</div> : <div className="mt-3 h-1.5 overflow-hidden bg-[#ecece6]">
                <div className="h-full bg-[#c96e64] transition-[width] duration-200" style={{ width: `${uploadProgress}%` }} />
              </div>}
              {uploadPhase === "uploading" && <button type="button" onClick={() => uploadTaskRef.current?.cancel()} className="mt-3 text-xs font-semibold text-[#9c4b42] hover:underline">Cancel upload</button>}
            </div>}
            {uploadError && !uploadingImage && (
              <p role="alert" className="border border-[#e5c8c5] bg-[#fbefed] p-3 text-xs leading-5 text-[#99443d]">
                {uploadError}
              </p>
            )}
            {draft.image && !uploadingImage && <div className="flex items-center gap-3 border border-[#191a18]/12 bg-white p-3">
              <img src={draft.image} alt={draft.imageAlt || "Featured image preview"} className="h-16 w-24 bg-[#e5e3dd] object-cover" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#162432]">Image uploaded</p>
                {!draft.image.startsWith("data:") && (
                  <p className="mt-1 truncate text-[11px] text-[#606970]">{draft.image}</p>
                )}
              </div>
              <button type="button" onClick={() => updateDraft("image", "")} className="shrink-0 text-xs font-semibold text-[#9c4b42] hover:underline">Remove</button>
            </div>}
          </div>
          <label className={labelClass}>Featured image alt text
            <input value={draft.imageAlt} onChange={(event) => updateDraft("imageAlt", event.target.value)} className={inputClass} />
          </label>
          <label className={labelClass}>SEO keywords, separated by commas
            <input value={draft.keywords.join(", ")} onChange={(event) => updateDraft("keywords", event.target.value.split(",").map((word) => word.trim()).filter(Boolean))} className={inputClass} />
          </label>
          <label className={labelClass}>Introduction
            <textarea required rows={4} value={draft.intro} onChange={(event) => updateDraft("intro", event.target.value)} className={inputClass} />
          </label>

          <BlogSectionsEditor
            adminUid={adminUid}
            sections={draft.sections}
            onChange={(updater) =>
              setDraft((current) => ({
                ...current,
                sections: updater(current.sections),
              }))
            }
            onUploadingChange={setUploadingSections}
            inputClass={inputClass}
            labelClass={labelClass}
          />

          <label className={labelClass}>
            Closing paragraph <span className="font-normal text-[#8a8a83]">(optional)</span>
            <textarea
              rows={3}
              value={draft.closingParagraph ?? ""}
              onChange={(event) => updateDraft("closingParagraph", event.target.value)}
              placeholder="Add a concluding summary or final takeaway (optional)"
              className={inputClass}
            />
          </label>

          {renderFeedback(false)}

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="submit"
              name="status"
              value="draft"
              onClick={() => { submitModeRef.current = "draft"; }}
              disabled={saving || uploadingImage || uploadingSections}
              className="w-full border border-[#191a18]/25 bg-white px-4 py-3.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#191a18] transition-colors hover:border-[#191a18] hover:bg-[#f5f4f0] disabled:cursor-wait disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save as draft"}
            </button>
            <button
              type="submit"
              name="status"
              value="publish"
              onClick={() => { submitModeRef.current = "publish"; }}
              disabled={saving || uploadingImage || uploadingSections}
              className="w-full bg-[#191a18] px-4 py-3.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#c96e64] disabled:cursor-wait disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save and publish"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
