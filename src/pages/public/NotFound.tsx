import React from 'react';
import { Button } from '../../components/common/Button';

export const NotFound: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => (
  <div className="min-h-[60vh] flex items-center justify-center px-6 py-20 bg-white">
    <div className="max-w-md text-center">
      <p className="font-mono text-xs text-[#737373]">404</p>
      <h1 className="mt-2 font-display text-2xl font-bold text-[#111111]">Page not found</h1>
      <p className="mt-2 text-sm text-[#525252]">
        The requested route does not exist or has moved. Return to the main GradFlow portal.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Button onClick={() => onNavigate('/')}>Back to Home</Button>
      </div>
    </div>
  </div>
);
