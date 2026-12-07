"use client";

import { useRef, useState } from "react";
import {
  ImagePlus,
  Plus,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import type { BlogArticle, BlogSectionImage } from "@/data/blog";
import { uploadArticleImage } from "@/lib/firebase/image-upload";

export type SectionImageItem = BlogSectionImage & { id: string };

export type EditorSection = {
  id: string;
  heading: string;
  paragraphs: string[];
  images: SectionImageItem[];
};

type SectionUploadState = {
  total: number;
  completed: number;
  currentName: string;
  progress: number;
  phase: "optimizing" | "uploading";
};

let fallbackIdCounter = 0;

export function createClientId(prefix: string) {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  fallbackIdCounter += 1;
  return `${prefix}_${Date.now()}_${fallbackIdCounter}`;
}

export function createBlankSection(): EditorSection {
  return {
    id: createClientId("sec"),
    heading: "",
    paragraphs: [""],
    images: [],
  };
}

type HydratableSection = {
  id?: string;
  heading?: string;
  paragraphs?: string[];
  images?: (BlogSectionImage & { id?: string })[];
};

/**
 * Normalizes persisted Firestore/draft sections and legacy `contentImages`
 * into independent section objects with stable unique IDs.
 */
export function hydrateEditorSections(
  sections?: HydratableSection[],
  contentImages?: BlogArticle["contentImages"]
): EditorSection[] {
  const safeSections = Array.isArray(sections) && sections.length > 0 ? sections : [createBlankSection()];
  const safeLegacyImages = Array.isArray(contentImages) ? contentImages : [];

  return safeSections.map((section, index) => {
    const ownImages = Array.isArray(section.images) ? section.images : [];
    const legacyImagesForIndex =
      ownImages.length === 0
        ? safeLegacyImages.filter((img) => {
          const clampedIndex = Math.min(Math.max(0, img.afterSection ?? 0), safeSections.length - 1);
          return clampedIndex === index;
        })
        : [];

    const sourceImages = ownImages.length > 0 ? ownImages : legacyImagesForIndex;

    return {
      id: typeof section.id === "string" && section.id ? section.id : createClientId("sec"),
      heading: typeof section.heading === "string" ? section.heading : "",
      paragraphs:
        Array.isArray(section.paragraphs) && section.paragraphs.length > 0
          ? section.paragraphs.map((p) => (typeof p === "string" ? p : ""))
          : [""],
      images: sourceImages
        .filter((img) => Boolean(img && typeof img.src === "string" && img.src.trim()))
        .map((img) => ({
          id:
            "id" in img && typeof img.id === "string" && img.id
              ? img.id
              : createClientId("img"),
          src: img.src,
          alt: typeof img.alt === "string" ? img.alt : "",
          caption: typeof img.caption === "string" ? img.caption : "",
        })),
    };
  });
}

function paragraphsToText(paragraphs: string[]) {
  return paragraphs.join("\n\n");
}

type BlogSectionsEditorProps = {
  adminUid: string;
  sections: EditorSection[];
  onChange: (updater: (current: EditorSection[]) => EditorSection[]) => void;
  onUploadingChange?: (isUploading: boolean) => void;
  inputClass: string;
  labelClass: string;
};

export default function BlogSectionsEditor({
  adminUid,
  sections,
  onChange,
  onUploadingChange,
  inputClass,
  labelClass,
}: BlogSectionsEditorProps) {
  const [dropActiveSectionId, setDropActiveSectionId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [uploadStates, setUploadStates] = useState<Record<string, SectionUploadState>>({});
  const [sectionErrors, setSectionErrors] = useState<Record<string, string>>({});
  const [urlDrafts, setUrlDrafts] = useState<Record<string, string>>({});
  const activeUploadsRef = useRef(0);

  const updateSection = (sectionId: string, updater: (sec: EditorSection) => EditorSection) => {
    onChange((current) => current.map((item) => (item.id === sectionId ? updater(item) : item)));
  };

  const insertSectionAt = (index: number) => {
    const newSection = createBlankSection();
    onChange((current) => [
      ...current.slice(0, index),
      newSection,
      ...current.slice(index),
    ]);
  };

  const deleteSectionById = (sectionId: string) => {
    onChange((current) => current.filter((item) => item.id !== sectionId));
    setConfirmDeleteId(null);
    setSectionErrors((prev) => {
      const next = { ...prev };
      delete next[sectionId];
      return next;
    });
  };

  const handleFilesForSection = async (sectionId: string, fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    activeUploadsRef.current += 1;
    onUploadingChange?.(true);
    setSectionErrors((prev) => ({ ...prev, [sectionId]: "" }));

    const errors: string[] = [];

    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      setUploadStates((prev) => ({
        ...prev,
        [sectionId]: {
          total: files.length,
          completed: i,
          currentName: file.name,
          progress: 0,
          phase: "optimizing",
        },
      }));

      try {
        const uploadedUrl = await uploadArticleImage(file, adminUid, {
          onPhase: (phase, label) => {
            setUploadStates((prev) => ({
              ...prev,
              [sectionId]: {
                total: files.length,
                completed: i,
                currentName: label,
                progress: prev[sectionId]?.progress ?? 0,
                phase,
              },
            }));
          },
          onProgress: (percent) => {
            setUploadStates((prev) => ({
              ...prev,
              [sectionId]: {
                total: files.length,
                completed: i,
                currentName: prev[sectionId]?.currentName ?? file.name,
                progress: percent,
                phase: "uploading",
              },
            }));
          },
        });

        updateSection(sectionId, (sec) => ({
          ...sec,
          images: [
            ...sec.images,
            {
              id: createClientId("img"),
              src: uploadedUrl,
              alt: sec.heading.trim(),
              caption: "",
            },
          ],
        }));
      } catch (err) {
        const message = err instanceof Error ? err.message : "Upload failed.";
        errors.push(`${file.name}: ${message}`);
      }
    }

    setUploadStates((prev) => {
      const next = { ...prev };
      delete next[sectionId];
      return next;
    });

    if (errors.length > 0) {
      setSectionErrors((prev) => ({
        ...prev,
        [sectionId]: errors.join(" "),
      }));
    }

    activeUploadsRef.current = Math.max(0, activeUploadsRef.current - 1);
    if (activeUploadsRef.current === 0) {
      onUploadingChange?.(false);
    }
  };

  const addImageUrlToSection = (sectionId: string) => {
    const raw = (urlDrafts[sectionId] ?? "").trim();
    if (!raw) return;
    updateSection(sectionId, (sec) => ({
      ...sec,
      images: [
        ...sec.images,
        {
          id: createClientId("img"),
          src: raw,
          alt: sec.heading.trim(),
          caption: "",
        },
      ],
    }));
    setUrlDrafts((prev) => ({ ...prev, [sectionId]: "" }));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className={labelClass}>Article sections</p>
          <p className="mt-0.5 text-[11px] text-[#6E737D]">
            {sections.length} {sections.length === 1 ? "section" : "sections"} · Add content and images inside each section.
          </p>
        </div>
        <button
          type="button"
          onClick={() => insertSectionAt(sections.length)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#65503E] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#544232]"
        >
          <Plus size={14} />
          Add New Section
        </button>
      </div>

      {sections.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#CBD4DE] bg-[#F7FAFC]/80 p-8 text-center">
          <p className="text-sm font-medium text-[#111315]">No sections added yet.</p>
          <p className="mt-1 text-xs text-[#6E737D]">Add a section to write content and attach images.</p>
          <button
            type="button"
            onClick={() => insertSectionAt(0)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#65503E] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#544232]"
          >
            <Plus size={14} />
            Add New Section
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {sections.map((section, index) => {
            const uploadState = uploadStates[section.id];
            const sectionError = sectionErrors[section.id];
            const isFileDropActive = dropActiveSectionId === section.id;

            return (
              <section
                key={section.id}
                aria-label={`Section ${index + 1}`}
                className="rounded-2xl border border-white/85 bg-[#FAFBFD]/90 p-4 shadow-[0_14px_30px_-24px_rgba(17,19,21,0.22)] transition-all sm:p-5"
              >
                {/* Card Header: Numbering and Delete */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAECEF] pb-3">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[linear-gradient(135deg,#2F7FA0_0%,#0B5E7D_100%)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-white">
                      Section {index + 1}
                    </span>

                    <span className="text-[11px] text-[#6E737D]">
                      {section.images.length} {section.images.length === 1 ? "image" : "images"}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(confirmDeleteId === section.id ? null : section.id)}
                      title="Delete section"
                      className="inline-flex items-center gap-1 rounded-full border border-[#e5c8c5] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#9c4b42] hover:bg-[#fbf1ef]"
                    >
                      <Trash2 size={12} />
                      Delete
                    </button>
                  </div>
                </div>

                {/* Inline Delete Confirmation */}
                {confirmDeleteId === section.id && (
                  <div
                    role="alertdialog"
                    aria-label={`Confirm delete Section ${index + 1}`}
                    className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#e5c8c5] bg-[#fbefed] px-3.5 py-2.5 text-xs text-[#99443d]"
                  >
                    <span className="font-medium">
                      Delete Section {index + 1}{section.heading ? ` (“${section.heading}”)` : ""}? This also removes its images.
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => deleteSectionById(section.id)}
                        className="rounded-md bg-[#9c4b42] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#823a32]"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-md border border-[#d9d8d1] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#555750] hover:bg-[#f6f5f0]"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* Section Text Fields */}
                <div className="mt-4 space-y-3">
                  <label className={labelClass}>
                    Section {index + 1} heading
                    <input
                      aria-label={`Section ${index + 1} heading`}
                      placeholder="Enter section heading"
                      value={section.heading}
                      onChange={(event) => {
                        const value = event.target.value;
                        updateSection(section.id, (sec) => ({ ...sec, heading: value }));
                      }}
                      className={inputClass}
                    />
                  </label>

                  <label className={labelClass}>
                    Section {index + 1} content
                    <textarea
                      aria-label={`Section ${index + 1} paragraphs`}
                      rows={5}
                      placeholder="Write paragraphs. Separate paragraphs with a blank line."
                      value={paragraphsToText(section.paragraphs)}
                      onChange={(event) => {
                        const nextParagraphs = event.target.value.split(/\n\s*\n/);
                        updateSection(section.id, (sec) => ({ ...sec, paragraphs: nextParagraphs }));
                      }}
                      className={inputClass}
                    />
                  </label>
                </div>

                {/* Independent Section Image Upload & Preview Gallery */}
                <div className="mt-4 space-y-3 rounded-2xl border border-[#E3E8EE] bg-white p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111315]">
                      <ImagePlus size={14} className="text-[#0E6B8A]" />
                      Section {index + 1} Images
                    </p>
                    <span className="text-[11px] text-[#6E737D]">
                      Upload or drag &amp; drop multiple images
                    </span>
                  </div>

                  {/* Drag & Drop Multi-File Upload Zone */}
                  <label
                    onDragOver={(event) => {
                      if (event.dataTransfer.types.includes("Files")) {
                        event.preventDefault();
                        event.stopPropagation();
                        event.dataTransfer.dropEffect = "copy";
                        if (dropActiveSectionId !== section.id) setDropActiveSectionId(section.id);
                      }
                    }}
                    onDragLeave={(event) => {
                      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                        if (dropActiveSectionId === section.id) setDropActiveSectionId(null);
                      }
                    }}
                    onDrop={(event) => {
                      if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
                        event.preventDefault();
                        event.stopPropagation();
                        setDropActiveSectionId(null);
                        void handleFilesForSection(section.id, event.dataTransfer.files);
                      }
                    }}
                    className={`flex flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-4 text-center transition ${
                      uploadState
                        ? "cursor-wait border-[#0E6B8A] bg-[#E6F3F8]/70 opacity-80"
                        : isFileDropActive
                          ? "cursor-copy border-[#0E6B8A] bg-[#E6F3F8]/80"
                          : "cursor-pointer border-[#CBD4DE] bg-[#F7FAFC]/80 hover:border-[#0E6B8A] hover:bg-[#E6F3F8]/55"
                    }`}
                  >
                    <input
                      type="file"
                      multiple
                      accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                      disabled={Boolean(uploadState)}
                      className="sr-only"
                      onChange={(event) => {
                        if (event.target.files && event.target.files.length > 0) {
                          void handleFilesForSection(section.id, event.target.files);
                        }
                        event.currentTarget.value = "";
                      }}
                    />
                    <UploadCloud size={20} className="text-[#E38D2C]" />
                    <span className="mt-1.5 text-xs font-semibold text-[#111315]">
                      {isFileDropActive
                        ? "Drop images to upload to this section"
                        : "Click to select or drag & drop images"}
                    </span>
                    <span className="mt-0.5 text-[11px] text-[#6E737D]">
                      Select multiple JPG, PNG, WebP, or GIF files at once
                    </span>
                  </label>

                  {/* Quick Image URL Input */}
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="url"
                      aria-label={`Section ${index + 1} image URL`}
                      value={urlDrafts[section.id] ?? ""}
                      onChange={(event) =>
                        setUrlDrafts((prev) => ({ ...prev, [section.id]: event.target.value }))
                      }
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          addImageUrlToSection(section.id);
                        }
                      }}
                      placeholder="Or paste an image URL and click Add"
                      className="w-full rounded-xl border border-[#DCE2E8] bg-white px-3 py-2 text-xs text-[#111315] outline-none focus:border-[#0E6B8A]"
                    />
                    <button
                      type="button"
                      onClick={() => addImageUrlToSection(section.id)}
                      className="shrink-0 rounded-full border border-[#DCE2E8] bg-white px-3.5 py-2 text-xs font-semibold text-[#111315] hover:border-[#0E6B8A] hover:bg-[#E6F3F8]/50"
                    >
                      Add URL
                    </button>
                  </div>

                  {/* Per-Section Upload Progress */}
                  {uploadState && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="rounded-2xl border border-[#E3E8EE] bg-[#F7FAFC] p-3"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="min-w-0 truncate font-medium text-[#111315]">
                          {uploadState.phase === "optimizing" ? "Preparing" : "Uploading"} ({uploadState.completed + 1}/{uploadState.total}): {uploadState.currentName}
                        </span>
                        {uploadState.phase === "uploading" && (
                          <span className="shrink-0 font-semibold text-[#0E6B8A]">
                            {uploadState.progress}%
                          </span>
                        )}
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#EAECEF]">
                        <div
                          className="h-full rounded-full bg-[linear-gradient(90deg,#0E6B8A_0%,#E38D2C_100%)] transition-[width] duration-200"
                          style={{
                            width:
                              uploadState.phase === "optimizing"
                                ? "35%"
                                : `${uploadState.progress}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Per-Section Upload Error */}
                  {sectionError && (
                    <p role="alert" className="rounded-lg bg-[#fbefed] p-2.5 text-xs leading-5 text-[#99443d]">
                      {sectionError}
                    </p>
                  )}

                  {/* Preview Gallery Grid */}
                  {section.images.length > 0 && (
                    <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
                      {section.images.map((image, imgIdx) => (
                        <div
                          key={image.id}
                          className="group relative overflow-hidden rounded-xl border border-[#E3E8EE] bg-[#FAFBFD]"
                        >
                          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EEF2F6]">
                            <img
                              src={image.src}
                              alt={image.alt || `Section ${index + 1} preview ${imgIdx + 1}`}
                              className="h-full w-full object-cover"
                            />
                            <button
                              type="button"
                              aria-label={`Remove image ${imgIdx + 1} from Section ${index + 1}`}
                              onClick={() =>
                                updateSection(section.id, (sec) => ({
                                  ...sec,
                                  images: sec.images.filter((item) => item.id !== image.id),
                                }))
                              }
                              className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#65503E]/75 text-white transition hover:bg-[#9c4b42]"
                            >
                              <X size={14} />
                            </button>
                            <span className="absolute bottom-2 left-2 rounded-full bg-[#65503E]/70 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
                              Image {imgIdx + 1}
                            </span>
                          </div>
                          <div className="space-y-2 p-2.5">
                            <input
                              aria-label={`Section ${index + 1} image ${imgIdx + 1} alt text`}
                              placeholder="Alt text (accessibility)"
                              value={image.alt}
                              onChange={(event) => {
                                const val = event.target.value;
                                updateSection(section.id, (sec) => ({
                                  ...sec,
                                  images: sec.images.map((item) =>
                                    item.id === image.id ? { ...item, alt: val } : item
                                  ),
                                }));
                              }}
                              className="w-full rounded-lg border border-[#DCE2E8] bg-white px-2.5 py-1.5 text-xs text-[#111315] outline-none focus:border-[#0E6B8A]"
                            />
                            <input
                              aria-label={`Section ${index + 1} image ${imgIdx + 1} caption`}
                              placeholder="Caption (optional)"
                              value={image.caption}
                              onChange={(event) => {
                                const val = event.target.value;
                                updateSection(section.id, (sec) => ({
                                  ...sec,
                                  images: sec.images.map((item) =>
                                    item.id === image.id ? { ...item, caption: val } : item
                                  ),
                                }));
                              }}
                              className="w-full rounded-lg border border-[#DCE2E8] bg-white px-2.5 py-1.5 text-xs text-[#111315] outline-none focus:border-[#0E6B8A]"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {sections.length > 0 && (
        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={() => insertSectionAt(sections.length)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE2E8] bg-white px-4 py-2 text-xs font-semibold text-[#111315] transition hover:border-[#0E6B8A] hover:bg-[#E6F3F8]/50"
          >
            <Plus size={14} />
            Add New Section
          </button>
        </div>
      )}
    </div>
  );
}
