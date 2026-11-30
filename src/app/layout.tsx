import type { Metadata } from "next";
import SmoothScroll from "@/components/SmoothScroll";
import "./globals.css";
import WhatsAppButton from "@/components/WhatsAppButton";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: {
    default: "Studio Cave | Architecture, Interior Design & Construction",
    template: "%s | Studio Cave",
  },
  description:
    "Studio Cave delivers thoughtful architecture, interior design, construction management and turnkey solutions for residential and commercial spaces.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <SmoothScroll />
          <Navbar />
          <WhatsAppButton />
        {children}
      </body>
    </html>
  );
}
