import type { Metadata, Viewport } from "next";
import { Inter, Manrope, DM_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-primary", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-ai", display: "swap" });

export const metadata: Metadata = {
  title: "AI mentor | Intelligent Academic Mentoring & Growth Platform",
  description:
    "Connect academic progress, AI-powered study guidance, and human mentorship in one modern educational platform.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#641E35",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${manrope.variable} ${dmSans.variable} antialiased bg-[#FBF8F7] text-[#30252A] selection:bg-[#F4DCE2] selection:text-[#481629] font-primary`}
      >
        {children}
      </body>
    </html>
  );
}
