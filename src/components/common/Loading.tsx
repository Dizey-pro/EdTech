import React from 'react';

export const LoadingSpinner: React.FC<{ label?: string }> = ({ label = 'Loading workspace...' }) => (
  <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
    <div className="h-6 w-6 rounded-full border-2 border-[#E5E5E5] border-t-[#111111] animate-spin" />
    <p className="text-xs font-medium text-[#737373]">{label}</p>
  </div>
);

export const TableSkeleton: React.FC<{ rows?: number; cols?: number }> = ({ rows = 5, cols = 4 }) => (
  <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white">
    <div className="border-b border-[#E5E5E5] bg-[#F7F7F7] px-4 py-3 flex gap-6">
      {Array.from({ length: cols }).map((_, idx) => (
        <div key={idx} className="h-3 w-20 rounded bg-[#E5E5E5] animate-pulse" />
      ))}
    </div>
    <div className="divide-y divide-[#E5E5E5]">
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div key={rIdx} className="px-4 py-3.5 flex gap-6">
          {Array.from({ length: cols }).map((__, cIdx) => (
            <div key={cIdx} className="h-3.5 flex-1 rounded bg-[#F0F0F0] animate-pulse" />
          ))}
        </div>
      ))}
    </div>
  </div>
);
