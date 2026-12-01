
"use client";

import { Menu } from "lucide-react";

type Props = {
  onMenuClick: () => void;
  title: string;
};

export default function AdminHeader({ onMenuClick, title }: Props) {
  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center border-b border-[#E6E6E2] bg-white/95 px-5 backdrop-blur-md md:px-8">
      <button
        onClick={onMenuClick}
        aria-label="Open navigation"
        className="mr-4 rounded-lg p-2 text-[#111111] hover:bg-[#F5F5F0] lg:hidden"
      >
        <Menu size={22} />
      </button>

      <h1 className="text-lg font-semibold tracking-tight text-[#111111]">
        {title}
      </h1>

      <div className="ml-auto inline-flex items-center gap-2 rounded-full border border-[#E6E6E2] bg-[#FAFAF8] px-3 py-1.5 text-[11px] font-medium text-[#52524C]">
        <span className="h-2 w-2 rounded-full bg-[#FACC15]" aria-hidden="true" />
        Studio Cave CMS
      </div>
    </header>
  );
}
