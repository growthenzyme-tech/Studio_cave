"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";

type ArticleShareProps = { title: string; description: string };

export default function ArticleShare({ title, description }: ArticleShareProps) {
  const [copied, setCopied] = useState(false);

  const share = (network: "x" | "facebook" | "linkedin") => {
    const url = window.location.href;
    const encodedUrl = encodeURIComponent(url);
    const encodedTitle = encodeURIComponent(title);
    const encodedText = encodeURIComponent(`${title} — ${description}`);
    const destinations = {
      x: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}&title=${encodedTitle}`,
    };

    window.open(destinations[network], "_blank", "noopener,noreferrer");
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("Copy this article link", window.location.href);
    }
  };

  return (
    <section aria-label="Share this article" className="mt-8 pt-2">
      <p className="mb-3 text-[9px] font-bold uppercase tracking-[0.2em] text-[#777872]">Share this article</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" aria-label="Share on X" title="Share on X" onClick={() => share("x")} className="flex h-10 w-10 items-center justify-center border border-[#191a18]/15 text-[#444640] transition-colors hover:border-[#c96e64] hover:text-[#9e4f59]">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[17px] w-[17px] fill-current"><path d="M18.9 2H22l-6.78 7.75L23.2 22h-6.25l-4.9-7.4L5.58 22H2.45l7.25-8.29L1.8 2h6.4l4.43 6.76L18.9 2Zm-1.1 18h1.73L7.27 3.89H5.41L17.8 20Z" /></svg>
        </button>
        <button type="button" aria-label="Share on Facebook" title="Share on Facebook" onClick={() => share("facebook")} className="flex h-10 w-10 items-center justify-center border border-[#191a18]/15 text-[#444640] transition-colors hover:border-[#c96e64] hover:text-[#9e4f59]">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px] fill-current"><path d="M13.5 21v-8.2h2.76l.41-3.2H13.5V7.56c0-.93.26-1.56 1.59-1.56h1.7V3.14C16.5 3.05 15.5 3 14.34 3c-2.72 0-4.58 1.66-4.58 4.71V9.6H7v3.2h2.76V21h3.74Z" /></svg>
        </button>
        <button type="button" aria-label="Share on LinkedIn" title="Share on LinkedIn" onClick={() => share("linkedin")} className="flex h-10 w-10 items-center justify-center border border-[#191a18]/15 text-[#444640] transition-colors hover:border-[#c96e64] hover:text-[#9e4f59]">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[17px] w-[17px] fill-current"><path d="M5.2 7.4a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4ZM3.3 9h3.8v12H3.3V9Zm6.2 0h3.6v1.64h.05A3.95 3.95 0 0 1 16.7 8.7c3.9 0 4.62 2.56 4.62 5.9V21h-3.8v-5.68c0-1.35-.02-3.1-1.9-3.1-1.9 0-2.2 1.48-2.2 3V21H9.5V9Z" /></svg>
        </button>
        <button type="button" aria-label={copied ? "Article link copied" : "Copy article link"} title={copied ? "Link copied" : "Copy link"} onClick={copyLink} className="flex h-10 w-10 items-center justify-center border border-[#191a18]/15 text-[#444640] transition-colors hover:border-[#c96e64] hover:text-[#9e4f59]">
          {copied ? <Check aria-hidden="true" size={17} /> : <Copy aria-hidden="true" size={17} />}
        </button>
      </div>
    </section>
  );
}
