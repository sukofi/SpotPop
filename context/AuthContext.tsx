import React, { createContext, useContext, useEffect, useState } from 'react';
import { signInAnonymously, getProfile, Profile } from '../lib/db';

interface AuthContextValue {
  userId: string | null;
  profile: Profile | null;
  refreshProfile: () => Promise<void>;
  isReady: boolean;
}

const AuthContext = createContext<AuthContextValue>({
  userId: null,
  profile: null,
  refreshProfile: async () => {},
  isReady: false,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isReady, setIsReady] = useState(false);

  const loadProfile = async (uid: string) => {
    const p = await getProfile(uid);
    setProfile(p);
  };

  const refreshProfile = async () => {
    if (userId) await loadProfile(userId);
  };

  useEffect(() => {
    (async () => {
      const uid = await signInAnonymously();
      if (uid) {
        setUserId(uid);
        await loadProfile(uid);
      }
      setIsReady(true);
    })();
  }, []);

  return (
    <AuthContext.Provider value={{ userId, profile, refreshProfile, isReady }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
