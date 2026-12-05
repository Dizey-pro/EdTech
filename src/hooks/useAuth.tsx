import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from '../services/firebase';
import { ensureUserProfile, getUserProfile, signInWithGoogle, signOut } from '../services/authService';
import type { UserProfile } from '../types/gradflow';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  signingIn: boolean;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          const prof = await ensureUserProfile(nextUser);
          setProfile(prof);
        } catch {
          setProfile({
            uid: nextUser.uid,
            displayName: nextUser.displayName || nextUser.email || 'Educator',
          });
        }
      } else {
        setProfile(null);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const loginWithGoogle = async () => {
    setSigningIn(true);
    try {
      const signedIn = await signInWithGoogle();
      setUser(signedIn);
      const prof = await ensureUserProfile(signedIn);
      setProfile(prof);
    } finally {
      setSigningIn(false);
    }
  };

  const logout = async () => {
    await signOut();
    setProfile(null);
  };

  const refreshProfile = async () => {
    if (!auth.currentUser) return;
    const latest = await getUserProfile(auth.currentUser.uid);
    if (latest) {
      setProfile(latest);
      return;
    }
    const prof = await ensureUserProfile(auth.currentUser);
    setProfile(prof);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        signingIn,
        loginWithGoogle,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
