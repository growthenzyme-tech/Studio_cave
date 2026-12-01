
"use client";

import { Menu } from "lucide-react";

type Props = {
  onMenuClick: () => void;
  title: string;
};

export default function AdminHeader({ onMenuClick, title }: Props) {
  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center border-b border-white/70 bg-white/75 px-5 backdrop-blur-md md:px-8">
      <button
        onClick={onMenuClick}
        aria-label="Open navigation"
        className="mr-4 rounded-xl p-2 text-[#111315] hover:bg-black/5 lg:hidden"
      >
        <Menu size={22} />
      </button>

      <h1 className="text-lg font-semibold tracking-tight text-[#111315]">
        {title}
      </h1>

      <div className="ml-auto inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/90 px-3.5 py-1.5 text-[11px] font-medium text-[#5B6068] shadow-[0_8px_20px_-14px_rgba(17,19,21,0.35)]">
        <span className="h-2 w-2 rounded-full bg-[#0E6B8A]" aria-hidden="true" />
        Studio Cave CMS
      </div>
    </header>
  );
}
