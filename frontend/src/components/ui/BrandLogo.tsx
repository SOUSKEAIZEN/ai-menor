import React from 'react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

interface BrandLogoProps {
  className?: string;
  href?: string;
  badge?: string;
}

export const BrandLogo = ({ className, href = "/", badge }: BrandLogoProps) => {
  return (
    <Link href={href} className={cn("group relative inline-flex items-center gap-2.5 w-fit shrink-0", className)}>
      <div className="relative flex items-center justify-center w-9 h-9 rounded-[12px] bg-gradient-to-br from-[#641E35] to-[#481629] shadow-[0_6px_16px_-4px_rgba(100,30,53,0.45),inset_0_1px_0_rgba(255,255,255,0.22)] border border-[#7B2945]/40 transition-transform duration-300 group-hover:scale-[1.04]">
        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-[18px] h-[18px] text-white">
          <path d="M12 6V2.5H9" stroke="#DDF3F0" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="4" y="6" width="16" height="13" rx="4" fill="rgba(255,255,255,0.12)" stroke="white" strokeWidth="1.6" />
          <path d="M2 12.5H4" stroke="#EAC2CE" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M20 12.5H22" stroke="#EAC2CE" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="9.2" cy="12.5" r="1.4" fill="#35B6B0" />
          <circle cx="14.8" cy="12.5" r="1.4" fill="#35B6B0" />
        </svg>
      </div>

      <div className="flex items-center gap-2">
        <span className="font-display font-extrabold text-[19px] tracking-tight text-[#481629] transition-colors group-hover:text-[#641E35]">
          AI mentor
        </span>
        {badge && (
          <span className="px-2 py-0.5 rounded-[8px] text-[10px] font-semibold uppercase tracking-wider bg-[#FAEDF0] text-[#641E35] border border-[#EAC2CE]">
            {badge}
          </span>
        )}
      </div>
    </Link>
  );
};
