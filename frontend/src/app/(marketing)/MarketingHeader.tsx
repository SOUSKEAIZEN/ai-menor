"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const navLinks = [
  { name: "Features", href: "/features" },
  { name: "How It Works", href: "/how-it-works" },
  { name: "For Students", href: "/for-students" },
  { name: "For Mentors", href: "/for-mentors" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export default function MarketingHeader() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMobileMenuOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isMobileMenuOpen]);

  return (
    <>
      <div
        className={cn(
          "fixed top-0 left-0 right-0 z-40 px-3 sm:px-6 pt-3 sm:pt-4 pb-2 pointer-events-none transition-all duration-200",
          isScrolled && "bg-gradient-to-b from-[#FBF8F7]/95 via-[#FBF8F7]/72 to-transparent"
        )}
      >
        <header
          className={cn(
            "max-w-7xl mx-auto h-16 floating-header px-4 sm:px-6 flex items-center justify-between gap-4 pointer-events-auto",
            isScrolled && "floating-header-scrolled"
          )}
        >
          <BrandLogo href="/" />

          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "px-3.5 py-2 rounded-[11px] text-sm font-medium transition-all duration-200 border",
                    isActive
                      ? "bg-[#FAEDF0]/90 text-[#641E35] font-semibold border-[#EAC2CE]/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]"
                      : "text-[#786A70] border-transparent hover:text-[#641E35] hover:bg-white/70 hover:border-[#EADFE2]/80 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]"
                  )}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:flex items-center gap-2.5">
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">Sign In</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/register">
                  Get Started <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </Button>
            </div>

            <button
              type="button"
              className="lg:hidden w-10 h-10 rounded-[12px] bg-[#FAEDF0]/80 hover:bg-[#F4DCE2] text-[#641E35] border border-[#EAC2CE]/70 flex items-center justify-center transition-colors cursor-pointer"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </header>
      </div>

      {/* Mobile Slide-in Navigation Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
              className="fixed inset-0 bg-[#30252A]/40 backdrop-blur-sm"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <motion.aside
              initial={shouldReduceMotion ? { x: 0 } : { x: "105%" }}
              animate={{ x: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { x: "105%" }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-3 right-3 w-[290px] max-w-[calc(100vw-1.5rem)] floating-sidebar flex flex-col z-50"
            >
              <div className="h-16 flex items-center justify-between px-4 border-b border-[#EADFE2]/75 shrink-0">
                <BrandLogo href="/" />
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="w-9 h-9 rounded-[11px] bg-[#FAEDF0] text-[#641E35] hover:bg-[#F4DCE2] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto p-4 space-y-1.5 custom-scrollbar">
                {navLinks.map((link) => {
                  const isActive = pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={cn(
                        "flex items-center justify-between px-4 py-3 rounded-[13px] text-sm font-semibold transition-colors",
                        isActive
                          ? "bg-white text-[#641E35] border border-[#EADFE2] shadow-xs"
                          : "text-[#30252A] hover:bg-[#FAEDF0] hover:text-[#641E35]"
                      )}
                    >
                      <span>{link.name}</span>
                      <ArrowRight className="w-4 h-4 text-[#786A70]" />
                    </Link>
                  );
                })}
              </nav>

              <div className="p-4 border-t border-[#EADFE2] space-y-2.5 bg-[#FAEDF0]/40 rounded-b-[22px]">
                <Button asChild variant="outline" className="w-full" onClick={() => setIsMobileMenuOpen(false)}>
                  <Link href="/login">Sign In</Link>
                </Button>
                <Button asChild className="w-full" onClick={() => setIsMobileMenuOpen(false)}>
                  <Link href="/register">
                    Get Started <ArrowRight className="w-4 h-4" />
                  </Link>
                </Button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
