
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
    <div className="min-h-screen bg-[#F7F7F5] text-[#111111]">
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
