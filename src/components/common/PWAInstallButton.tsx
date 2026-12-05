import React, { useState } from 'react';
import { Download, WifiOff } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { Modal } from './Modal';
import { Button } from './Button';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <Button variant="secondary" size="sm" onClick={install}>
        <Download className="h-3.5 w-3.5" />
        <span>{compact ? 'Install' : 'Install App'}</span>
      </Button>
    );
  }

  if (isIOS) {
    return (
      <>
        <Button variant="secondary" size="sm" onClick={() => setShowIOSGuide(true)}>
          <Download className="h-3.5 w-3.5" />
          <span>Install on iOS</span>
        </Button>
        <Modal
          open={showIOSGuide}
          onClose={() => setShowIOSGuide(false)}
          title="Install GradFlow on iPhone or iPad"
          subtitle="Use offline lesson plans and cached study packs directly from your home screen."
        >
          <ol className="space-y-2 text-sm text-[#525252] list-decimal list-inside">
            <li>Tap the Share button in the Safari navigation bar.</li>
            <li>Scroll down and select Add to Home Screen.</li>
            <li>Tap Add to launch GradFlow in standalone mode.</li>
          </ol>
          <div className="mt-5 flex justify-end">
            <Button onClick={() => setShowIOSGuide(false)}>Done</Button>
          </div>
        </Modal>
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg border border-[#262626] bg-[#111111] px-3.5 py-2 text-xs font-medium text-white shadow-sm no-print"
      role="status"
    >
      <WifiOff className="h-3.5 w-3.5" />
      <span>Offline Mode — Local IndexedDB drafts active</span>
    </div>
  );
};
