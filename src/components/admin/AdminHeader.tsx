
"use client";

import { Menu } from "lucide-react";

type Props = {
  onMenuClick: () => void;
  title: string;
};

export default function AdminHeader({ onMenuClick, title }: Props) {
  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center border-b border-[#E8EAE4] bg-white/95 px-5 backdrop-blur-md md:px-8">
      <button
        onClick={onMenuClick}
        aria-label="Open navigation"
        className="mr-4 rounded-lg p-2 text-[#29382F] hover:bg-[#F3F5F0] lg:hidden"
      >
        <Menu size={22} />
      </button>

      <h1 className="text-lg font-semibold text-[#29382F]">
        {title}
      </h1>

      <div className="ml-auto text-xs text-[#788477]">
        Studio Cave CMS
      </div>
    </header>
  );
}
