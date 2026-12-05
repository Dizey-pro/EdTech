import React from 'react';

export const BRAND_LOGO_LIGHT = '/assets/brand/gradflow-logo.png';
export const BRAND_LOGO_DARK = '/assets/brand/gradflow-logo-white.png';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  showWordmark?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', { icon: string; text: string }> = {
  sm: { icon: 'h-6 w-auto', text: 'text-lg' },
  md: { icon: 'h-7 w-auto', text: 'text-xl' },
  lg: { icon: 'h-9 w-auto', text: 'text-2xl' },
};

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'light',
  size = 'sm',
  label = 'GradFlow',
  showWordmark = true,
  className = '',
}) => {
  const { icon, text } = SIZE_CLASSES[size];
  const src = variant === 'dark' ? BRAND_LOGO_DARK : BRAND_LOGO_LIGHT;

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <img
        src={src}
        alt={showWordmark ? '' : label}
        aria-hidden={showWordmark}
        className={`shrink-0 object-contain select-none ${icon}`}
      />
      {showWordmark && (
        <span
          className={`font-display font-bold tracking-tight whitespace-nowrap ${text} ${
            variant === 'dark' ? 'text-white' : 'text-[#111111]'
          }`}
        >
          {label}
        </span>
      )}
    </span>
  );
};
