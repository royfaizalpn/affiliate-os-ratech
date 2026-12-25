import React from 'react';
import { classNames } from '../../lib/format';

interface RatechLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
}

export const RatechLogo: React.FC<RatechLogoProps> = ({ variant = 'light', compact = false }) => {
  const isDarkBg = variant === 'light';
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-tech-500 to-tech-700 shadow-glow">
        <svg viewBox="0 0 28 28" className="h-5 w-5" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M5 20L11 8L16 16L20 10L23 20" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="20" cy="8" r="2.5" fill="#93C5FD" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className={classNames('flex items-center gap-1.5 text-[15px] font-extrabold tracking-tight', isDarkBg ? 'text-white' : 'text-navy-950')}>
            <span>Affiliate OS</span>
            <span className={classNames('rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider', isDarkBg ? 'bg-tech-600/30 text-tech-200 border border-tech-400/30' : 'bg-tech-50 text-tech-700 border border-tech-200')}>
              v4.0
            </span>
          </div>
          <div className={classNames('text-[10px] font-semibold tracking-wider uppercase', isDarkBg ? 'text-slate-400' : 'text-slate-500')}>
            by RATECH · RTI
          </div>
        </div>
      )}
    </div>
  );
};
