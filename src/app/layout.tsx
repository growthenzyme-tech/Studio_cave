
import type { Metadata } from "next";
import "./globals.css";
import PublicLayout from "@/components/PublicLayout";

export const metadata: Metadata = {
  title: {
    default: "Studio Cave | Architecture, Interior Design & Construction",
    template: "%s | Studio Cave",
  },
  description:
    "Studio Cave delivers thoughtful architecture, interior design, construction management and turnkey solutions for residential and commercial spaces.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <PublicLayout>{children}</PublicLayout>
      </body>
    </html>
  );
}
