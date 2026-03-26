import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { User, Session } from '@supabase/supabase-js';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Update online status when user logs in/out
  useEffect(() => {
    if (!user) return;

    const updateStatus = async (status: string) => {
      await supabase.from('profiles').update({
        online_status: status,
        last_seen_at: new Date().toISOString(),
      }).eq('user_id', user.id);
    };

    updateStatus('online');

    const handleVisibility = () => {
      updateStatus(document.hidden ? 'away' : 'online');
    };

    const handleBeforeUnload = () => {
      // Use sendBeacon for reliable offline update
      const url = `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/profiles?user_id=eq.${user.id}`;
      const body = JSON.stringify({ online_status: 'offline', last_seen_at: new Date().toISOString() });
      navigator.sendBeacon(url, new Blob([body], { type: 'application/json' }));
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      updateStatus('offline');
    };
  }, [user]);

  const signUp = useCallback(async (
    email: string,
    password: string,
    fullName: string,
    extra?: { preferred_language?: string; date_of_birth?: string; gender?: string }
  ) => {
    return supabase.auth.signUp({
      email, password,
      options: {
        data: {
          full_name: fullName,
          ...(extra?.preferred_language && { preferred_language: extra.preferred_language }),
          ...(extra?.date_of_birth && { date_of_birth: extra.date_of_birth }),
          ...(extra?.gender && { gender: extra.gender }),
        },
        emailRedirectTo: window.location.origin,
      },
    });
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    return supabase.auth.signInWithPassword({ email, password });
  }, []);

  const signOut = useCallback(async () => {
    if (user) {
      await supabase.from('profiles').update({ online_status: 'offline' }).eq('user_id', user.id);
    }
    return supabase.auth.signOut();
  }, [user]);

  return { user, session, loading, signUp, signIn, signOut };
}
