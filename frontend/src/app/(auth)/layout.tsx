import React from "react";
import {
  BookOpen,
  Bot,
  GraduationCap,
  LineChart,
  Sparkles,
  Target,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#FBF8F7] text-[var(--main)] flex relative ambient-bg overflow-clip">
      {/* Unified Ambient Corner Lighting */}
      <div className="absolute -top-28 -left-24 w-[460px] h-[460px] rounded-full bg-[var(--blush-soft)] blur-[130px] opacity-65 pointer-events-none z-0" />
      <div className="absolute -bottom-32 left-[28%] w-[420px] h-[420px] rounded-full bg-[var(--accent-soft)] blur-[130px] opacity-65 pointer-events-none z-0" />
      <div className="absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full bg-[var(--blush-pale)] blur-[120px] opacity-80 pointer-events-none z-0" />
      <div className="absolute -bottom-28 -right-20 w-[440px] h-[440px] rounded-full bg-[var(--accent-soft)] blur-[130px] opacity-55 pointer-events-none z-0" />

      {/* Brand & AI Mentoring Showcase Side - Hidden on mobile */}
      <div className="hidden lg:flex lg:w-1/2 bg-white/62 backdrop-blur-xl border-r border-[#EADFE2]/85 flex-col justify-between px-12 xl:px-16 py-10 relative overflow-hidden z-10 shadow-[inset_-1px_0_0_rgba(255,255,255,0.85)]">
        {/* Subtle Dot Matrix Texture */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.28] pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(rgba(100, 30, 53, 0.14) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        <div className="relative z-10">
          <BrandLogo />
        </div>

        <div className="relative z-10 max-w-xl my-auto py-8 space-y-8">
          {/* AI Mentorship & Connected Learning Visual */}
          <div
            aria-hidden="true"
            className="relative rounded-[22px] bg-white/68 backdrop-blur-lg border border-white/90 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.96),0_0_0_1px_rgba(234,223,226,0.78),0_18px_40px_-16px_rgba(72,22,41,0.12)] overflow-hidden"
          >
            {/* Inner subtle corner glow */}
            <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-[#DDF3F0]/80 blur-2xl pointer-events-none" />
            <div className="absolute -bottom-10 -left-10 w-36 h-36 rounded-full bg-[#F4DCE2]/75 blur-2xl pointer-events-none" />

            <div className="relative h-[142px] w-full flex items-center justify-between px-2 sm:px-5">
              {/* SVG Connected Learning Network Paths */}
              <svg
                viewBox="0 0 460 140"
                fill="none"
                className="absolute inset-0 w-full h-full pointer-events-none"
                preserveAspectRatio="xMidYMid meet"
              >
                <defs>
                  <linearGradient id="authNodeLine1" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#EAC2CE" stopOpacity="0.9" />
                    <stop offset="50%" stopColor="#641E35" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#35B6B0" stopOpacity="0.8" />
                  </linearGradient>
                  <linearGradient id="authNodeLine2" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#35B6B0" stopOpacity="0.55" />
                    <stop offset="100%" stopColor="#641E35" stopOpacity="0.45" />
                  </linearGradient>
                </defs>
                {/* Concentric subtle orbital rings around center AI hub */}
                <circle
                  cx="230"
                  cy="70"
                  r="44"
                  stroke="#EAC2CE"
                  strokeOpacity="0.5"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <circle
                  cx="230"
                  cy="70"
                  r="64"
                  stroke="#35B6B0"
                  strokeOpacity="0.28"
                  strokeWidth="1"
                />
                {/* Connecting curves from left & right learning nodes into central AI hub */}
                <path
                  d="M 56 34 C 122 34, 152 68, 206 70"
                  stroke="url(#authNodeLine1)"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
                <path
                  d="M 56 106 C 122 106, 152 72, 206 70"
                  stroke="url(#authNodeLine2)"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
                <path
                  d="M 254 70 C 308 68, 338 34, 404 34"
                  stroke="url(#authNodeLine1)"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
                <path
                  d="M 254 70 C 308 72, 338 106, 404 106"
                  stroke="url(#authNodeLine2)"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
                {/* Subtle junction dots */}
                <circle cx="136" cy="52" r="3" fill="#641E35" fillOpacity="0.35" />
                <circle cx="136" cy="88" r="3" fill="#35B6B0" fillOpacity="0.55" />
                <circle cx="324" cy="52" r="3" fill="#35B6B0" fillOpacity="0.55" />
                <circle cx="324" cy="88" r="3" fill="#641E35" fillOpacity="0.35" />
              </svg>

              {/* Left Learning Nodes */}
              <div className="relative z-10 flex flex-col justify-between h-[112px]">
                <div className="w-11 h-11 rounded-[14px] bg-white/95 border border-[#EAC2CE]/80 text-[#641E35] flex items-center justify-center shadow-[0_8px_18px_-6px_rgba(72,22,41,0.12)]">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div className="w-11 h-11 rounded-[14px] bg-[#DDF3F0]/90 border border-[#35B6B0]/35 text-[#168F91] flex items-center justify-center shadow-[0_8px_18px_-6px_rgba(22,143,145,0.16)]">
                  <LineChart className="w-5 h-5" />
                </div>
              </div>

              {/* Center AI Mentor Core Node */}
              <div className="relative z-10 flex items-center justify-center">
                <div className="w-16 h-16 rounded-[20px] bg-gradient-to-br from-[#641E35] to-[#481629] text-white flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_14px_30px_-8px_rgba(100,30,53,0.45)] border border-[#7B2945]/50">
                  <Bot className="w-7 h-7" />
                </div>
                <span className="absolute -top-2 -right-2 w-6 h-6 rounded-[8px] bg-[#DDF3F0] border border-[#35B6B0]/45 text-[#168F91] flex items-center justify-center shadow-xs">
                  <Sparkles className="w-3.5 h-3.5" />
                </span>
              </div>

              {/* Right Mentorship & Goals Nodes */}
              <div className="relative z-10 flex flex-col justify-between h-[112px]">
                <div className="w-11 h-11 rounded-[14px] bg-[#FAEDF0]/95 border border-[#EAC2CE]/85 text-[#641E35] flex items-center justify-center shadow-[0_8px_18px_-6px_rgba(72,22,41,0.12)]">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div className="w-11 h-11 rounded-[14px] bg-white/95 border border-[#35B6B0]/35 text-[#168F91] flex items-center justify-center shadow-[0_8px_18px_-6px_rgba(22,143,145,0.14)]">
                  <Target className="w-5 h-5" />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl font-bold leading-tight">
              Empower your learning journey with world-class mentorship.
            </h1>
            <p className="text-[var(--muted)] text-lg leading-relaxed">
              Join thousands of students and mentors accelerating their careers through personalized guidance, curated resources, and meaningful connections.
            </p>
          </div>

          {/* Polished Floating User Statistics Card */}
          <div className="inline-flex items-center gap-4 px-5 py-3.5 rounded-[20px] bg-white/80 backdrop-blur-md border border-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_0_0_1px_rgba(234,223,226,0.82),0_14px_30px_-12px_rgba(72,22,41,0.12)] transition-all duration-200 hover:bg-white/92 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.98),0_0_0_1px_rgba(234,194,206,0.9),0_18px_34px_-12px_rgba(72,22,41,0.16)]">
            <div className="flex -space-x-3">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="w-11 h-11 rounded-full border-2 border-white bg-gradient-to-b from-[#FAEDF0] to-[#F4DCE2] text-[var(--main)] flex items-center justify-center text-sm font-medium shadow-[0_4px_10px_-4px_rgba(72,22,41,0.18)]"
                >
                  M{i}
                </div>
              ))}
            </div>
            <div className="h-8 w-px bg-[#EADFE2]" />
            <div className="flex flex-col justify-center">
              <span className="font-semibold text-[#481629]">Join 10,000+ users</span>
              <span className="text-sm text-[var(--muted)]">Students & Mentors</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-sm text-[var(--muted)]">
          &copy; {new Date().getFullYear()} AI mentor. All rights reserved.
        </div>
      </div>

      {/* Auth Form Side */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 py-8 sm:p-10 xl:p-14 relative overflow-hidden z-10">
        <div className="w-full max-w-[440px] relative z-10">
          {/* Mobile Logo */}
          <div className="flex lg:hidden justify-center mb-6">
            <BrandLogo className="scale-95" />
          </div>

          <div className="glass-auth-card rounded-[26px] p-6 sm:p-8 lg:p-9">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
