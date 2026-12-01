"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Bell, ChevronDown, LogOut, Menu, X, type LucideIcon } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { authApi } from "@/lib/api";
import { useDemoStore } from "@/store/demo-state";
import { cn } from "@/lib/utils";

export interface NavItem {
  name: string;
  href: string;
  icon: LucideIcon;
  badge?: string | number;
}

export interface DashboardShellProps {
  children: React.ReactNode;
  portalLabel: string;
  portalHomeHref: string;
  navItems: NavItem[];
  footerLinks?: NavItem[];
  notificationsHref?: string;
  notificationCount?: number;
  user: {
    name: string;
    email: string;
    initials: string;
    roleLabel: string;
  };
  profileLinks: NavItem[];
  contentMaxWidthClass?: string;
}

export function DashboardShell({
  children,
  portalLabel,
  portalHomeHref,
  navItems,
  footerLinks,
  notificationsHref,
  notificationCount = 0,
  user,
  profileLinks,
  contentMaxWidthClass = "max-w-7xl mx-auto",
}: DashboardShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const profileRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await authApi.logout();
    } catch {
      // Ignore network errors during logout redirect
    } finally {
      useDemoStore.getState().resetSessionState();
      setProfileMenuOpen(false);
      setLoggingOut(false);
      router.replace("/login");
    }
  };

  const activeNav = navItems.find(
    (item) => pathname === item.href || pathname.startsWith(item.href + "/")
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    const mainEl = mainRef.current;
    const handleScroll = () => {
      const mainTop = mainEl ? mainEl.scrollTop : 0;
      const winTop = typeof window !== "undefined" ? window.scrollY : 0;
      setIsScrolled(mainTop > 10 || winTop > 10);
    };
    handleScroll();
    mainEl?.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      mainEl?.removeEventListener("scroll", handleScroll);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen]);

  const renderNavLinks = (onNavigate?: () => void) => (
    <div className="space-y-1">
      {navItems.map((item) => {
        const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "group relative flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-[13px] text-[13.5px] font-semibold transition-all duration-200 ease-out",
              isActive
                ? "bg-white/92 backdrop-blur-sm text-[#641E35] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_8px_18px_-6px_rgba(72,22,41,0.13)] border border-[#EAC2CE]/80"
                : "text-[#30252A]/85 hover:bg-white/65 hover:border-[#EAC2CE]/55 hover:text-[#641E35] hover:shadow-[0_4px_12px_-6px_rgba(72,22,41,0.1)] border border-transparent"
            )}
          >
            {isActive && (
              <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-[#641E35] rounded-r-full shadow-[0_0_8px_rgba(100,30,53,0.3)]" />
            )}
            <span className="flex items-center gap-3 min-w-0">
              <Icon
                className={cn(
                  "w-[18px] h-[18px] shrink-0 transition-colors duration-200",
                  isActive ? "text-[#641E35]" : "text-[#786A70] group-hover:text-[#7B2945]"
                )}
              />
              <span className="truncate">{item.name}</span>
            </span>
            {item.badge !== undefined && Number(item.badge) > 0 && (
              <span className="px-2 py-0.5 rounded-[8px] text-[11px] font-bold bg-[#DDF3F0] text-[#168F91] border border-[#35B6B0]/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_2px_6px_-2px_rgba(22,143,145,0.22)] shrink-0">
                {item.badge}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-[100dvh] lg:h-[100dvh] bg-[#FBF8F7] text-[#30252A] flex ambient-bg p-2.5 sm:p-3 lg:p-4 gap-3.5 lg:gap-4 overflow-clip lg:overflow-hidden">
      <div className="ambient-blob-1" />
      <div className="ambient-blob-2" />
      <div className="ambient-blob-3" />

      {/* Mobile & Tablet Slide-in Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
              className="fixed inset-0 bg-[#30252A]/35 backdrop-blur-md"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.aside
              initial={shouldReduceMotion ? { x: 0 } : { x: "-105%" }}
              animate={{ x: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { x: "-105%" }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-3 left-3 w-[272px] max-w-[calc(100vw-1.5rem)] floating-sidebar flex flex-col z-50"
            >
              <div className="h-16 flex items-center justify-between px-4 border-b border-[#EADFE2]/75 shrink-0">
                <BrandLogo href={portalHomeHref} badge={portalLabel} />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="w-9 h-9 rounded-[11px] bg-[#FAEDF0]/90 text-[#641E35] hover:bg-[#F4DCE2] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto p-3.5 custom-scrollbar">
                {renderNavLinks(() => setMobileMenuOpen(false))}
              </nav>
              {footerLinks && footerLinks.length > 0 && (
                <div className="p-3 border-t border-[#EADFE2]/75 flex items-center gap-2 bg-[#FAEDF0]/35 backdrop-blur-sm rounded-b-[22px]">
                  {footerLinks.map((link) => {
                    const Icon = link.icon;
                    const active = pathname === link.href;
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={cn(
                          "flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-[12px] text-xs font-semibold transition-all duration-200",
                          active
                            ? "bg-white/95 text-[#641E35] border border-[#EADFE2] shadow-xs"
                            : "text-[#786A70] hover:bg-white/70 hover:text-[#641E35]"
                        )}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{link.name}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-[252px] shrink-0 floating-sidebar flex-col h-full min-h-0">
        <div className="h-16 flex items-center px-4 border-b border-[#EADFE2]/75 shrink-0">
          <BrandLogo href={portalHomeHref} badge={portalLabel} />
        </div>
        <nav className="flex-1 overflow-y-auto p-3.5 custom-scrollbar">
          {renderNavLinks()}
        </nav>
        {footerLinks && footerLinks.length > 0 && (
          <div className="p-3 border-t border-[#EADFE2]/75 flex items-center gap-2 bg-[#FAEDF0]/35 backdrop-blur-sm rounded-b-[22px]">
            {footerLinks.map((link) => {
              const Icon = link.icon;
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-[11px] text-xs font-semibold transition-all duration-200",
                    active
                      ? "bg-white/95 text-[#641E35] border border-[#EADFE2] shadow-xs"
                      : "text-[#786A70] hover:bg-white/75 hover:text-[#641E35]"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 min-h-0 flex flex-col lg:h-full gap-3.5">
        {/* Floating Header */}
        <header
          className={cn(
            "relative h-16 shrink-0 floating-header flex items-center justify-between px-3.5 sm:px-5 z-40",
            isScrolled && "floating-header-scrolled"
          )}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden w-10 h-10 rounded-[12px] bg-[#FAEDF0]/85 hover:bg-[#F4DCE2] text-[#641E35] border border-[#EAC2CE]/75 flex items-center justify-center transition-all duration-200 shrink-0 cursor-pointer shadow-xs"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="lg:hidden min-w-0 max-w-[145px] sm:max-w-none truncate">
              <BrandLogo href={portalHomeHref} className="scale-90 origin-left" />
            </div>
            <div className="hidden lg:flex items-center gap-2.5 min-w-0">
              <span className="px-2.5 py-1 rounded-[9px] bg-[#FAEDF0]/90 text-[#641E35] border border-[#EAC2CE]/85 text-xs font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
                {portalLabel} Portal
              </span>
              {activeNav && (
                <>
                  <span className="text-[#EADFE2]">/</span>
                  <span className="text-sm font-semibold text-[#30252A] truncate">
                    {activeNav.name}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {notificationsHref && (
              <Link
                href={notificationsHref}
                aria-label="View notifications"
                className="relative w-10 h-10 rounded-[12px] bg-white/75 backdrop-blur-md border border-[#EADFE2]/90 text-[#30252A] hover:bg-white hover:border-[#EAC2CE] hover:text-[#641E35] hover:shadow-[0_6px_16px_-6px_rgba(72,22,41,0.12)] flex items-center justify-center transition-all duration-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]"
              >
                <Bell className="w-[18px] h-[18px]" />
                {notificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-[7px] bg-[#168F91] text-white text-[10px] font-bold flex items-center justify-center shadow-[0_2px_8px_rgba(22,143,145,0.35)]">
                    {notificationCount}
                  </span>
                )}
              </Link>
            )}

            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                aria-expanded={profileMenuOpen}
                aria-label="Open account menu"
                className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1.5 rounded-[14px] bg-white/75 backdrop-blur-md border border-[#EADFE2]/90 hover:bg-white hover:border-[#EAC2CE] hover:shadow-[0_6px_16px_-6px_rgba(72,22,41,0.12)] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] transition-all duration-200 cursor-pointer"
              >
                <span className="w-8 h-8 rounded-[10px] bg-gradient-to-br from-[#641E35] to-[#481629] text-white flex items-center justify-center text-xs font-bold shrink-0 shadow-[0_3px_8px_-2px_rgba(72,22,41,0.35)]">
                  {user.initials}
                </span>
                <span className="hidden sm:flex flex-col text-left leading-tight">
                  <span className="text-xs font-bold text-[#30252A] max-w-[120px] truncate">
                    {user.name}
                  </span>
                  <span className="text-[11px] text-[#786A70]">{user.roleLabel}</span>
                </span>
                <ChevronDown
                  className={cn(
                    "w-3.5 h-3.5 text-[#786A70] transition-transform duration-200 hidden sm:block",
                    profileMenuOpen && "rotate-180"
                  )}
                />
              </button>

              <AnimatePresence>
                {profileMenuOpen && (
                  <motion.div
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.97 }}
                    transition={{ duration: shouldReduceMotion ? 0 : 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute right-0 top-full mt-2 w-64 max-w-[calc(100vw-1.5rem)] rounded-[18px] glass-dropdown z-50 overflow-hidden"
                  >
                    <div className="p-4 border-b border-[#EADFE2]/80 bg-[#FAEDF0]/70 backdrop-blur-sm">
                      <p className="font-bold text-[#30252A] text-sm truncate">{user.name}</p>
                      <p className="text-xs text-[#786A70] truncate mt-0.5">{user.email}</p>
                    </div>
                    <div className="p-1.5 space-y-0.5">
                      {profileLinks.map((link) => {
                        const Icon = link.icon;
                        return (
                          <Link
                            key={link.href}
                            href={link.href}
                            onClick={() => setProfileMenuOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-[#30252A] hover:bg-[#FAEDF0]/80 hover:text-[#641E35] rounded-[11px] transition-colors duration-150"
                          >
                            <Icon className="w-4 h-4 text-[#786A70]" />
                            {link.name}
                          </Link>
                        );
                      })}
                    </div>
                    <div className="p-1.5 border-t border-[#EADFE2]/80">
                      <button
                        type="button"
                        disabled={loggingOut}
                        onClick={() => void handleLogout()}
                        className="flex items-center gap-2.5 w-full px-3 py-2 text-sm font-semibold text-[#641E35] hover:bg-[#F4DCE2]/75 rounded-[11px] transition-colors duration-150 cursor-pointer disabled:opacity-60"
                      >
                        <LogOut className="w-4 h-4" />
                        {loggingOut ? "Logging out..." : "Log out"}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Scrollable Content Surface */}
        <main
          ref={mainRef}
          className="relative z-10 flex-1 min-w-0 min-h-0 overflow-x-clip lg:overflow-y-auto custom-scrollbar rounded-[24px] bg-white/94 border border-[#EADFE2]/90 p-3.5 sm:p-5 lg:p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_8px_28px_-12px_rgba(72,22,41,0.06)]"
        >
          <div className={contentMaxWidthClass}>{children}</div>
        </main>
      </div>
    </div>
  );
}
