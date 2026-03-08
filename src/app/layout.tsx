import type { Metadata } from "next";
import "./globals.css";
import { NavBar } from "@/components/NavBar";
import { GOOGLE_FONTS_URL } from "@/lib/themes";

export const metadata: Metadata = {
  title: "rezumay.io",
  description: "ATS-optimized resume and cover letter builder",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href={GOOGLE_FONTS_URL} rel="stylesheet" />
      </head>
      <body className="antialiased">
        <NavBar />
        <main className="max-w-7xl mx-auto px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
