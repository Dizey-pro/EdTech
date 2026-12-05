import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useSchool } from '../../hooks/useSchool';

export const NotificationCenter: React.FC = () => {
  const { notifications, dismissNotification } = useSchool();

  if (notifications.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none no-print">
      {notifications.map((note) => {
        const Icon =
          note.variant === 'success'
            ? CheckCircle2
            : note.variant === 'error' || note.variant === 'warning'
            ? AlertCircle
            : Info;

        return (
          <div
            key={note.id}
            className="pointer-events-auto flex items-start gap-3 rounded-xl border border-[#E5E5E5] bg-white p-3.5 shadow-sm"
            role="status"
          >
            <Icon className="h-4 w-4 text-[#111111] shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-[#111111]">{note.title}</p>
              <p className="mt-0.5 text-xs text-[#737373] break-words">{note.message}</p>
            </div>
            <button
              type="button"
              onClick={() => dismissNotification(note.id)}
              aria-label="Dismiss notification"
              className="text-[#A3A3A3] hover:text-[#111111] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class AppErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'An unexpected application error occurred.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F7F7] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-xl border border-[#E5E5E5] bg-white p-6">
            <div className="flex items-center gap-2 text-[#111111]">
              <AlertCircle className="h-5 w-5" />
              <h1 className="text-base font-semibold">Workspace Notice</h1>
            </div>
            <p className="mt-2 text-sm text-[#737373]">
              A secure operation could not be completed. Please refresh or check your permissions.
            </p>
            <p className="mt-3 rounded-lg bg-[#F7F7F7] p-3 font-mono text-xs text-[#525252] break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 w-full rounded-lg bg-[#111111] px-4 py-2 text-sm font-medium text-white hover:bg-[#262626] cursor-pointer"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
