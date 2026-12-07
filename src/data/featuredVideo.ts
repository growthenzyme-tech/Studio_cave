export interface FeaturedFilm {
  /** Any standard YouTube share, watch, shorts, or embed URL. */
  youtubeUrl: string;
  title: string;
}

export interface FeaturedVideoConfig {
  /** Primary film used by the About section (one video + description). */
  youtubeUrl: string;
  eyebrow: string;
  title: string;
  titleAccent?: string;
  /** Showcase strip: three films rendered side by side on desktop. */
  films: FeaturedFilm[];
}

export const FEATURED_VIDEO: FeaturedVideoConfig = {
  youtubeUrl: "https://youtu.be/xkvjBSUiRIE?si=744sDLnwKHTn9O8l",
  eyebrow: "FEATURED FILMS",
  title: "Architecture Experienced In Motion.",
  titleAccent: "In Motion.",
  films: [
    {
      youtubeUrl: "https://youtu.be/xkvjBSUiRIE?si=744sDLnwKHTn9O8l",
      title: "Architecture Experienced In Motion.",
    },
    {
      youtubeUrl: "https://youtu.be/xkvjBSUiRIE?si=744sDLnwKHTn9O8l",
      title: "Featured Film 2",
    },
    {
      youtubeUrl: "https://youtu.be/xkvjBSUiRIE?si=744sDLnwKHTn9O8l",
      title: "Featured Film 3",
    },
  ],
};

/**
 * Extracts an 11-character YouTube video ID from share links (`youtu.be/...`),
 * `youtube.com/watch?v=...`, `/embed/`, `/shorts/`, `/live/`, or raw IDs
 * so changing a film URL is always one line.
 */
export function extractYouTubeVideoId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      const candidate = parsed.pathname.split("/").filter(Boolean)[0];
      return candidate && /^[a-zA-Z0-9_-]{11}$/.test(candidate)
        ? candidate
        : null;
    }

    if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtube-nocookie.com"
    ) {
      const watchId = parsed.searchParams.get("v");
      if (watchId && /^[a-zA-Z0-9_-]{11}$/.test(watchId)) {
        return watchId;
      }

      const segments = parsed.pathname.split("/").filter(Boolean);
      const markerIdx = segments.findIndex((seg) =>
        ["embed", "shorts", "live", "v"].includes(seg)
      );
      if (markerIdx !== -1 && segments[markerIdx + 1]) {
        const pathId = segments[markerIdx + 1];
        return /^[a-zA-Z0-9_-]{11}$/.test(pathId) ? pathId : null;
      }
    }
  } catch {
    return null;
  }

  return null;
}
