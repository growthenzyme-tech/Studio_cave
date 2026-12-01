
"use client";

import { Menu } from "lucide-react";

type Props = {
  onMenuClick: () => void;
  title: string;
};

export default function AdminHeader({ onMenuClick, title }: Props) {
  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center border-b border-[#191a18]/12 bg-white/95 px-5 backdrop-blur-md md:px-8">
      <button
        onClick={onMenuClick}
        aria-label="Open navigation"
        className="mr-4 p-2 text-[#191a18] transition hover:bg-[#f5f4f0] lg:hidden"
      >
        <Menu size={22} />
      </button>

      <h1 className="text-lg font-bold tracking-[-0.02em] text-[#162432]">
        {title}
      </h1>

      <div className="ml-auto inline-flex items-center gap-2 border border-[#191a18]/15 bg-[#f8f8f7] px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#6d747a]">
        <span className="h-1.5 w-1.5 bg-[#c96e64]" aria-hidden="true" />
        Studio Cave CMS
      </div>
    </header>
  );
}
