import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";

export const metadata: Metadata = {
  title: "VDOR",
  description:
    "VDOR — Privacy-first video and audio streaming client with a refined Glassmorphism experience.",
  openGraph: {
    title: "VDOR",
    description:
      "VDOR — Privacy-first video and audio streaming client with a refined Glassmorphism experience.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="vdor-ambient-canvas min-h-screen">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
