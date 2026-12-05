import React from 'react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { Button } from '../../components/common/Button';

export const ForgotPassword: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => (
  <div className="min-h-[70vh] flex items-center justify-center bg-[#F7F7F7] px-6 py-16">
    <div className="w-full max-w-md rounded-xl border border-[#E5E5E5] bg-white p-8">
      <div className="mb-5">
        <BrandLogo variant="light" size="md" />
      </div>
      <p className="text-xs font-medium text-[#737373]">Account Recovery</p>
      <h1 className="mt-2 font-display text-2xl font-bold text-[#111111]">Google Account Security</h1>
      <p className="mt-3 text-sm text-[#525252] leading-relaxed">
        GradFlow uses verified Google Authentication to protect school records. If you cannot access your account, recover your Google credentials or contact your school administrator to verify your staff membership.
      </p>
      <div className="mt-6 flex gap-3">
        <Button onClick={() => onNavigate('/login')}>Back to Sign In</Button>
        <Button variant="secondary" onClick={() => onNavigate('/contact')}>Contact Support</Button>
      </div>
    </div>
  </div>
);
