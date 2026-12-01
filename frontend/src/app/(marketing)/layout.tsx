import React from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import MarketingHeader from "./MarketingHeader";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#FBF8F7] text-[#30252A] font-primary ambient-bg overflow-x-clip">
      <div className="ambient-blob-1" />
      <div className="ambient-blob-2" />
      <div className="ambient-blob-3" />

      <MarketingHeader />

      <main className="flex-1 pt-24 sm:pt-28">{children}</main>

      <footer className="border-t border-[#EADFE2] bg-white/85 backdrop-blur-md text-[#786A70] mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <BrandLogo href="/" />
            <p className="text-sm leading-relaxed max-w-xs">
              Academic mentoring reimagined — combining real-time progress intelligence with empathetic human guidance.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[10px] bg-[#DDF3F0] text-[#168F91] text-xs font-semibold border border-[#35B6B0]/30">
              <span className="w-2 h-2 rounded-full bg-[#168F91]" />
              Built for Higher Education
            </div>
          </div>

          <div>
            <h4 className="font-display font-bold text-[#481629] text-sm uppercase tracking-wider mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/features" className="hover:text-[#641E35] transition-colors">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="hover:text-[#641E35] transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/for-students" className="hover:text-[#641E35] transition-colors">
                  For Students
                </Link>
              </li>
              <li>
                <Link href="/for-mentors" className="hover:text-[#641E35] transition-colors">
                  For Mentors
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-[#481629] text-sm uppercase tracking-wider mb-4">
              Portals
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/student/dashboard" className="hover:text-[#641E35] transition-colors">
                  Student Dashboard
                </Link>
              </li>
              <li>
                <Link href="/mentor/dashboard" className="hover:text-[#641E35] transition-colors">
                  Mentor Workspace
                </Link>
              </li>
              <li>
                <Link href="/admin/dashboard" className="hover:text-[#641E35] transition-colors">
                  Admin Console
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#641E35] transition-colors">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-[#481629] text-sm uppercase tracking-wider mb-4">
              Company & Trust
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/about" className="hover:text-[#641E35] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#641E35] transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#641E35] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/security" className="hover:text-[#641E35] transition-colors">
                  Security & Compliance
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#EADFE2] py-6 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#786A70]">
            <p>&copy; {new Date().getFullYear()} AI mentor. All rights reserved.</p>
            <div className="flex items-center gap-5">
              <Link href="/privacy" className="hover:text-[#641E35] transition-colors">
                Privacy
              </Link>
              <Link href="/security" className="hover:text-[#641E35] transition-colors">
                Security
              </Link>
              <Link href="/contact" className="hover:text-[#641E35] transition-colors">
                Support
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
