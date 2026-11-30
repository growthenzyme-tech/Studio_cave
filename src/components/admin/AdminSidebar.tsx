
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase/client";
import {
  LayoutDashboard,
  FileText,
  PlusCircle,
  Folder,
  Images,
  Settings,
  ExternalLink,
  LogOut,
  X,
} from "lucide-react";

const menuItems = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "All Blogs", href: "/admin/blogs", icon: FileText },
  { label: "Create Blog", href: "/admin/blogs/new", icon: PlusCircle },
  { label: "Categories", href: "/admin/categories", icon: Folder },
  { label: "Media Library", href: "/admin/media", icon: Images },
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
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col bg-[#29382F] text-white transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[82px] items-center justify-between border-b border-white/10 px-6">
          <div>
            <h2 className="text-lg font-semibold tracking-[0.12em]">
              STUDIO CAVE
            </h2>
            <p className="mt-1 text-[10px] tracking-[0.25em] text-[#B6CBA9]">
              CONTENT MANAGEMENT
            </p>
          </div>

          <button
            onClick={onClose}
            className="lg:hidden"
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
            const active =
              pathname === href ||
              (href === "/admin/blogs" &&
                pathname.startsWith("/admin/blogs/"));

            return (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
                  active
                    ? "bg-[#B6CBA9] font-medium text-[#29382F]"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={18} />
                {label}
              </Link>
            );
          })}

          <div className="!mt-9 mb-4 px-3 text-[10px] font-semibold tracking-[0.2em] text-white/40">
            PREFERENCES
          </div>

          <Link
            href="/admin/settings"
            onClick={onClose}
            className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
              pathname === "/admin/settings"
                ? "bg-[#B6CBA9] text-[#29382F]"
                : "text-white/70 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Settings size={18} />
            Settings
          </Link>

          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-white/70 hover:bg-white/10 hover:text-white"
          >
            <ExternalLink size={18} />
            View Website
          </a>
        </nav>

        <div className="border-t border-white/10 p-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
