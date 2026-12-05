import React from 'react';
import { BrandLogo } from '../common/BrandLogo';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="border-t border-[#E5E5E5] bg-white">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-1">
            <BrandLogo variant="light" size="sm" label="GradFlow Education Cloud" className="[&>span:last-child]:text-base" />
            <p className="mt-3 text-xs leading-relaxed text-[#737373]">
              Unified academic management, offline-first lesson planning, automated assessments, and STEM learning for modern schools.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold text-[#111111]">Platform</p>
            <ul className="mt-3 space-y-2 text-xs text-[#737373]">
              <li>
                <button type="button" onClick={() => onNavigate('/features')} className="hover:text-[#111111] cursor-pointer">
                  Core Modules
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/pricing')} className="hover:text-[#111111] cursor-pointer">
                  Pricing & Pilot Terms
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/login')} className="hover:text-[#111111] cursor-pointer">
                  Account Sign In
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold text-[#111111]">Institution</p>
            <ul className="mt-3 space-y-2 text-xs text-[#737373]">
              <li>
                <button type="button" onClick={() => onNavigate('/about')} className="hover:text-[#111111] cursor-pointer">
                  About GradFlow
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/contact')} className="hover:text-[#111111] cursor-pointer">
                  Contact & Support
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/contact')} className="hover:text-[#111111] cursor-pointer">
                  Request a Demo
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold text-[#111111]">Governance & Access</p>
            <ul className="mt-3 space-y-2 text-xs text-[#737373]">
              <li>Role-Based Access Isolation</li>
              <li>Zimbabwe Data Protection Alignment</li>
              <li>WCAG AA Contrast & Keyboard Access</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#E5E5E5] pt-6 text-xs text-[#737373] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} GradFlow Education Cloud. All rights reserved.</p>
          <p>Harare · Southern Africa · Offline-Aware EdTech</p>
        </div>
      </div>
    </footer>
  );
};
