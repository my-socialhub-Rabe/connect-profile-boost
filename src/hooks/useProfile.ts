import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface UserProfile {
  user_id: string;
  full_name: string;
  username: string | null;
  avatar_url: string | null;
  bio: string | null;
  preferred_language: string;
  secondary_languages: string[];
  online_status: string;
  last_seen_at: string | null;
  created_at: string;
}

export function useProfile(userId?: string) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    supabase.from('profiles').select('*').eq('user_id', userId).single()
      .then(({ data }) => { setProfile(data as any); setLoading(false); });
  }, [userId]);

  return { profile, loading, setProfile };
}

export function useOnlineUsers() {
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());

  useEffect(() => {
    // Initial load
    supabase.from('profiles').select('user_id, online_status')
      .in('online_status', ['online', 'away'])
      .then(({ data }) => {
        if (data) setOnlineUsers(new Set(data.map(p => p.user_id)));
      });

    // Subscribe to presence changes
    const channel = supabase
      .channel('presence-changes')
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'profiles',
      }, (payload) => {
        const p = payload.new as any;
        setOnlineUsers(prev => {
          const next = new Set(prev);
          if (p.online_status === 'online' || p.online_status === 'away') {
            next.add(p.user_id);
          } else {
            next.delete(p.user_id);
          }
          return next;
        });
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  return onlineUsers;
}
