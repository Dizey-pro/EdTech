import React, { useState } from 'react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../hooks/useAuth';

export const Register: React.FC<{ onNavigate: (path: string) => void }> = ({ onNavigate }) => {
  const { loginWithGoogle, signingIn } = useAuth();
  const [error, setError] = useState('');

  const handleStart = async () => {
    setError('');
    try {
      await loginWithGoogle();
      onNavigate('/app');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center bg-[#F7F7F7] px-6 py-16">
      <div className="w-full max-w-md rounded-xl border border-[#E5E5E5] bg-white p-8">
        <div className="mb-5">
          <BrandLogo variant="light" size="md" />
        </div>
        <p className="text-xs font-medium text-[#737373]">School Onboarding</p>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#111111]">
          Create your school workspace
        </h1>
        <p className="mt-2 text-sm text-[#525252] leading-relaxed">
          Sign in with your verified Google account to configure your school, academic term, and grading rules—or launch a sample Zimbabwean school workspace to explore immediately.
        </p>

        <div className="mt-6">
          <Button className="w-full" size="lg" loading={signingIn} onClick={handleStart}>
            Sign In with Google to Begin
          </Button>
        </div>

        {error && <p className="mt-3 text-xs text-[#DC2626]">{error}</p>}

        <div className="mt-6 border-t border-[#E5E5E5] pt-5 flex items-center justify-between text-xs text-[#737373]">
          <span>Already have a workspace?</span>
          <button type="button" onClick={() => onNavigate('/login')} className="font-medium text-[#111111] hover:underline cursor-pointer">
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
};
