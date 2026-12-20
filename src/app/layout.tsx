import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Civic Safe — Verified Civic Issue Reporting",
  description: "Report street and neighborhood issues with automatic photo verification. Real-time tracking for citizens and municipal officers.",
  keywords: ["Civic Safe", "civic", "community", "issue tracker", "photo verification", "municipality", "citizen reporting"],
  authors: [{ name: "Civic Safe Team" }],
  icons: {
    icon: "/logo.svg?v=2",
    shortcut: "/logo.svg?v=2",
    apple: "/logo.svg?v=2",
  },
  openGraph: {
    title: "Civic Safe — Verified Civic Issue Reporting",
    description: "Report potholes, garbage, streetlights, and water leaks with instant civic & photo authenticity verification.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Civic Safe — Verified Civic Issue Reporting",
    description: "Report civic issues with instant civic & photo authenticity verification.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
        <SonnerToaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
