
"use client";

import { usePathname } from "next/navigation";
import SmoothScroll from "@/components/SmoothScroll";
import Navbar from "@/components/Navbar";
import WhatsAppButton from "@/components/WhatsAppButton";
import FirebaseAnalytics from "@/components/FirebaseAnalytics";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const isAdminRoute = pathname.startsWith("/admin");

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <>
      <FirebaseAnalytics />
      <SmoothScroll />
      <Navbar />
      <WhatsAppButton />
      {children}
    </>
  );
}
