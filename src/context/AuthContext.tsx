import React, { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { useQueryClient } from '@tanstack/react-query';
import { Alert, Linking } from 'react-native';
import { manageAuthRefresh, supabase } from '@/services/supabase';
import { completeEmailConfirmation } from '@/services/authLink';

type AuthState = { session: Session | null; loading: boolean };
const AuthContext = createContext<AuthState | undefined>(undefined);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(!!supabase);
  const client = useQueryClient();
  useEffect(() => {
    if (!supabase) return;
    const stopRefresh = manageAuthRefresh();
    const handleLink = (url: string) => {
      void completeEmailConfirmation(url).catch(() => {
        Alert.alert('Please log in', 'If your email was confirmed, log in with your email and password.');
      });
    };
    const links = Linking.addEventListener('url', event => handleLink(event.url));
    void Linking.getInitialURL().then(url => { if (url) handleLink(url); }).catch(() => undefined);
    // INITIAL_SESSION is emitted after Supabase restores its persisted session.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setLoading(false);
    });
    return () => { subscription.unsubscribe(); links.remove(); stopRefresh(); };
  }, []);
  // Remove private cached data after a sign-out or account switch.
  const userId = session?.user.id;
  useEffect(() => {
    client.removeQueries({ predicate: query => query.queryKey[0] === 'bookings' && query.queryKey[1] !== userId });
  }, [client, userId]);
  return <AuthContext.Provider value={{ session, loading }}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
