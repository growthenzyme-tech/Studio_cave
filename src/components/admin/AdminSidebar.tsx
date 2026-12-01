
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase/client";
import {
  LayoutDashboard,
  FileText,
  PlusCircle,
  ExternalLink,
  LogOut,
  X,
} from "lucide-react";

const menuItems = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "All Blogs", href: "/admin/blogs", icon: FileText },
  { label: "Create Blog", href: "/admin/blogs/new", icon: PlusCircle },
];

type Props = {
  open: boolean;
  onClose: () => void;
};

export default function AdminSidebar({ open, onClose }: Props) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await signOut(auth);
    router.replace("/admin/login");
  };

  return (
    <>
      {open && (
        <button
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-white/10 bg-[#111111] text-white transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[82px] items-center justify-between border-b border-white/10 px-6">
          <div>
            <h2 className="text-lg font-semibold tracking-[0.12em] text-white">
              STUDIO CAVE
            </h2>
            <p className="mt-1 text-[10px] font-medium tracking-[0.25em] text-[#FACC15]">
              CONTENT MANAGEMENT
            </p>
          </div>

          <button
            onClick={onClose}
            className="text-white/75 hover:text-[#FACC15] lg:hidden"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-7">
          <p className="mb-4 px-3 text-[10px] font-semibold tracking-[0.2em] text-white/40">
            MAIN MENU
          </p>

          {menuItems.map(({ label, href, icon: Icon }) => {
            const active = !href.includes("#") && pathname === href;

            return (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
                  active
                    ? "bg-[#FACC15] font-semibold text-[#111111] shadow-[0_8px_20px_-10px_rgba(250,204,21,0.75)]"
                    : "text-white/75 hover:bg-white/8 hover:text-white"
                }`}
              >
                <Icon size={18} />
                {label}
              </Link>
            );
          })}

          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-white/75 hover:bg-white/8 hover:text-[#FACC15]"
          >
            <ExternalLink size={18} />
            View Website
          </a>
        </nav>

        <div className="border-t border-white/10 p-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-white/75 transition hover:bg-white/8 hover:text-[#FACC15]"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
