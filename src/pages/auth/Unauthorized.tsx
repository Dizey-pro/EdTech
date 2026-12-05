import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { Button } from '../../components/common/Button';

export const Unauthorized: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => (
  <div className="min-h-[60vh] flex items-center justify-center px-6 py-16">
    <div className="max-w-md w-full rounded-xl border border-[#E5E5E5] bg-white p-8 text-center">
      <ShieldAlert className="mx-auto h-7 w-7 text-[#111111]" />
      <h1 className="mt-3 font-display text-xl font-bold text-[#111111]">Access Restricted</h1>
      <p className="mt-2 text-sm text-[#525252]">
        Your current role does not have permission to open this workspace view.
      </p>
      <div className="mt-6">
        <Button onClick={() => onNavigate('/app')}>Return to Dashboard</Button>
      </div>
    </div>
  </div>
);
