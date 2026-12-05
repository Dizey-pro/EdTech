import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../hooks/useAuth';

interface LoginProps {
  onNavigate: (path: string) => void;
}

export const Login: React.FC<LoginProps> = ({ onNavigate }) => {
  const { loginWithGoogle, signingIn, user } = useAuth();
  const [error, setError] = useState('');

  const handleGoogleSignIn = async () => {
    setError('');
    try {
      await loginWithGoogle();
      onNavigate('/app');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in with Google.');
    }
  };

  if (user) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#F7F7F7] px-6 py-16">
        <div className="w-full max-w-md rounded-xl border border-[#E5E5E5] bg-white p-8 text-center">
          <div className="mb-4 flex justify-center">
            <BrandLogo variant="light" size="md" />
          </div>
          <h1 className="font-display text-xl font-bold text-[#111111]">Already Signed In</h1>
          <p className="mt-2 text-sm text-[#525252]">
            Signed in as <span className="font-medium text-[#111111]">{user.email}</span>
          </p>
          <div className="mt-6">
            <Button className="w-full" onClick={() => onNavigate('/app')}>
              Continue to School Workspace
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[75vh] flex items-center justify-center bg-[#F7F7F7] px-6 py-16">
      <div className="w-full max-w-md rounded-xl border border-[#E5E5E5] bg-white p-8">
        <div className="mb-5">
          <BrandLogo variant="light" size="md" />
        </div>
        <div className="flex items-center gap-2 text-xs text-[#737373]">
          <Lock className="h-3.5 w-3.5 text-[#111111]" />
          <span>Verified School Authentication</span>
        </div>
        <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#111111]">
          Sign in to GradFlow
        </h1>
        <p className="mt-2 text-sm text-[#525252] leading-relaxed">
          Access your school administration, markbooks, offline lesson planner, assessments, and STEM learning workspace.
        </p>

        <div className="mt-6">
          <Button className="w-full" size="lg" loading={signingIn} onClick={handleGoogleSignIn}>
            Continue with Google
          </Button>
        </div>

        {error && (
          <p className="mt-3 rounded-lg border border-[#E5E5E5] bg-[#F7F7F7] p-3 text-xs text-[#DC2626]">
            {error}
          </p>
        )}

        <div className="mt-6 border-t border-[#E5E5E5] pt-5 flex items-center justify-between text-xs text-[#737373]">
          <button type="button" onClick={() => onNavigate('/register')} className="hover:text-[#111111] cursor-pointer">
            New School Onboarding
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/forgot-password')}
            className="hover:text-[#111111] cursor-pointer"
          >
            Account Recovery
          </button>
        </div>
      </div>
    </div>
  );
};
