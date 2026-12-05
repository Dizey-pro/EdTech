import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { Button } from '../common/Button';

export type PublicRoutePath =
  | '/'
  | '/features'
  | '/about'
  | '/pricing'
  | '/contact'
  | '/login'
  | '/register'
  | '/forgot-password';

interface NavbarProps {
  currentPath: string;
  isAuthenticated: boolean;
  onNavigate: (path: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPath, isAuthenticated, onNavigate }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const links: Array<{ label: string; path: PublicRoutePath }> = [
    { label: 'Home', path: '/' },
    { label: 'Platform', path: '/features' },
    { label: 'About', path: '/about' },
    { label: 'Pricing', path: '/pricing' },
    { label: 'Contact', path: '/contact' },
  ];

  const handleNav = (path: string) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E5E5] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4">
        <button
          type="button"
          onClick={() => handleNav('/')}
          className="whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BrandLogo variant="light" size="sm" />
        </button>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#525252]">
          {links.map((item) => {
            const active = currentPath === item.path;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNav(item.path)}
                className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer hover:text-[#111111] ${
                  active ? 'text-[#111111] underline underline-offset-8 decoration-2' : ''
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden md:block">
            <Button
              size="sm"
              onClick={() => handleNav(isAuthenticated ? '/app' : '/login')}
            >
              {isAuthenticated ? 'Open Workspace' : 'Sign In'}
            </Button>
          </div>
          <button
            type="button"
            className="md:hidden rounded-lg border border-[#E5E5E5] p-2 text-[#111111] cursor-pointer"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E5E5E5] bg-white px-6 py-4 space-y-2">
          {links.map((item) => (
            <button
              key={item.path}
              type="button"
              onClick={() => handleNav(item.path)}
              className={`block w-full text-left py-2 text-sm font-medium ${
                currentPath === item.path ? 'text-[#111111]' : 'text-[#525252]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-[#E5E5E5]">
            <Button
              className="w-full"
              onClick={() => handleNav(isAuthenticated ? '/app' : '/login')}
            >
              {isAuthenticated ? 'Open Workspace' : 'Sign In'}
            </Button>
          </div>
        </div>
      )}
    </header>
  );
};
