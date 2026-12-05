import { AppErrorBoundary, NotificationCenter } from './components/common/Notification';
import { OfflineIndicator } from './components/common/PWAInstallButton';
import { AuthProvider } from './hooks/useAuth';
import { SchoolProvider } from './hooks/useSchool';
import { AppRouter } from './router/AppRouter';

export default function App() {
  return (
    <AppErrorBoundary>
      <AuthProvider>
        <SchoolProvider>
          <AppRouter />
          <NotificationCenter />
          <OfflineIndicator />
        </SchoolProvider>
      </AuthProvider>
    </AppErrorBoundary>
  );
}
