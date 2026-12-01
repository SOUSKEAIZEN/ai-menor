import React from 'react';
import { BrandLogo } from '@/components/ui/BrandLogo';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--main)] flex relative ambient-bg overflow-x-clip">
      {/* Brand Side - Hidden on mobile */}
      <div className="hidden lg:flex lg:w-1/2 bg-white/75 backdrop-blur-xl border-r border-[#EADFE2]/90 flex-col justify-between p-12 relative overflow-hidden shadow-[inset_-1px_0_0_rgba(255,255,255,0.85)]">
        {/* Decorative background elements */}
        <div className="absolute top-[-12%] left-[-10%] w-[52%] h-[52%] bg-[var(--blush-soft)] rounded-full blur-[130px] opacity-65 pointer-events-none" />
        <div className="absolute bottom-[-12%] right-[-10%] w-[52%] h-[52%] bg-[var(--accent-soft)] rounded-full blur-[130px] opacity-70 pointer-events-none" />
        <div className="absolute top-[35%] right-[-14%] w-[36%] h-[36%] bg-[var(--blush-pale)] rounded-full blur-[110px] opacity-60 pointer-events-none" />
        
        <div className="relative z-10">
          <BrandLogo />
        </div>

        <div className="relative z-10 max-w-lg mt-20">
          <h1 className="text-4xl font-bold leading-tight mb-6">
            Empower your learning journey with world-class mentorship.
          </h1>
          <p className="text-[var(--muted)] text-lg mb-12">
            Join thousands of students and mentors accelerating their careers through personalized guidance, curated resources, and meaningful connections.
          </p>
          
          <div className="inline-flex items-center gap-4 px-4 py-3 rounded-[18px] bg-white/72 backdrop-blur-md border border-[#EADFE2]/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_10px_24px_-12px_rgba(72,22,41,0.1)]">
            <div className="flex -space-x-3.5">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="w-11 h-11 rounded-full border-2 border-white bg-[var(--fade)] text-[var(--main)] flex items-center justify-center text-sm font-medium shadow-xs">
                  M{i}
                </div>
              ))}
            </div>
            <div className="flex flex-col justify-center">
              <span className="font-semibold">Join 10,000+ users</span>
              <span className="text-sm text-[var(--muted)]">Students & Mentors</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-sm text-[var(--muted)]">
          &copy; {new Date().getFullYear()} AI mentor. All rights reserved.
        </div>
      </div>

      {/* Auth Side */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 py-8 sm:p-12 relative overflow-hidden">
        <div className="ambient-blob-3 opacity-80" />
        <div className="ambient-blob-2 opacity-65" />
        <div className="w-full max-w-md relative z-10">
          {/* Mobile Logo */}
          <div className="flex lg:hidden justify-center mb-5">
            <BrandLogo className="scale-90" />
          </div>
          
          <div className="glass-auth-card rounded-[24px] p-6 sm:p-8">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
