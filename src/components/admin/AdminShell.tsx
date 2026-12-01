
"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";

export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Login page must not display the CMS sidebar.
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const pageTitles: Record<string, string> = {
    "/admin/dashboard": "Dashboard",
    "/admin/blogs": "All Blogs",
    "/admin/blogs/new": "Create Blog",
    "/admin/categories": "Categories",
    "/admin/media": "Media Library",
    "/admin/settings": "Settings",
  };

  const title = pageTitles[pathname] || "Blog Management";

  return (
    <div className="min-h-screen bg-[#F7F6F3] bg-[radial-gradient(circle_at_92%_6%,rgba(246,192,84,0.34),transparent_42%),radial-gradient(circle_at_8%_90%,rgba(195,224,238,0.48),transparent_46%),linear-gradient(180deg,#FAF8F4_0%,#F2F4F7_100%)] text-[#111315]">
      <AdminSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="min-h-screen lg:pl-[260px]">
        <AdminHeader
          title={title}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="p-5 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
