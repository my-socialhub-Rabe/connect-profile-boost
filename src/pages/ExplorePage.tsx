import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useOnlineUsers } from '@/hooks/useProfile';
import { getLanguageFlag, getLanguageName } from '@/lib/translation';
import { motion } from 'framer-motion';
import { Search, Users, Globe, MessageCircle } from 'lucide-react';
import UserAvatar from '@/components/UserAvatar';
import StatusDot from '@/components/StatusDot';
import { Link, useNavigate } from 'react-router-dom';

export default function ExplorePage() {
  const { user } = useAuth();
  const onlineUsers = useOnlineUsers();
  const navigate = useNavigate();
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from('profiles').select('*').then(({ data }) => {
      setAllUsers((data || []).filter(p => p.user_id !== user?.id));
      setLoading(false);
    });
  }, [user]);

  const filtered = allUsers.filter(u =>
    !search || u.full_name?.toLowerCase().includes(search.toLowerCase())
  );

  const startChat = async (otherUserId: string) => {
    if (!user) return;
    // Check existing conversation
    const { data: myParts } = await supabase.from('conversation_participants').select('conversation_id').eq('user_id', user.id);
    if (myParts) {
      for (const mp of myParts) {
        const { data: other } = await supabase.from('conversation_participants').select('user_id')
          .eq('conversation_id', mp.conversation_id).eq('user_id', otherUserId);
        if (other?.length) {
          const { data: conv } = await supabase.from('conversations').select('type')
            .eq('id', mp.conversation_id).eq('type', 'private').maybeSingle();
          if (conv) { navigate(`/messages/${mp.conversation_id}`); return; }
        }
      }
    }
    const { data: conv } = await supabase.from('conversations').insert({ type: 'private', created_by: user.id }).select().single();
    if (conv) {
      await supabase.from('conversation_participants').insert([
        { conversation_id: conv.id, user_id: user.id },
        { conversation_id: conv.id, user_id: otherUserId },
      ]);
      navigate(`/messages/${conv.id}`);
    }
  };

  return (
    <div className="space-y-5">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-xl md:text-2xl font-bold text-foreground">Explorer</h1>
        <p className="text-muted-foreground text-xs">Découvrez la communauté SocialHub</p>
      </motion.div>

      <div className="relative">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher des utilisateurs..."
          className="w-full pl-10 pr-4 py-3 bg-card border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
      </div>

      {/* Online count */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <StatusDot status="online" size="sm" />
        <span>{onlineUsers.size} utilisateur{onlineUsers.size !== 1 ? 's' : ''} en ligne</span>
      </div>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground text-sm">Chargement...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 bg-card rounded-2xl border border-border">
          <Users size={40} className="mx-auto text-muted-foreground/20 mb-3" />
          <h3 className="font-semibold text-foreground mb-1">Aucun utilisateur trouvé</h3>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {filtered.map((u, i) => {
            const isOnline = onlineUsers.has(u.user_id);
            return (
              <motion.div key={u.user_id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="bg-card border border-border rounded-xl p-4 shadow-card hover:shadow-elevated transition-shadow">
                <div className="flex items-start gap-3">
                  <div className="relative flex-shrink-0">
                    <UserAvatar src={u.avatar_url} userId={u.user_id} size="md" />
                    <StatusDot status={isOnline ? 'online' : 'offline'} size="sm" className="absolute -bottom-0.5 -right-0.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-foreground text-sm truncate">{u.full_name}</p>
                    <p className="text-xs text-muted-foreground truncate">{u.bio || 'Aucune bio'}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-[10px] bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full flex items-center gap-1">
                        {getLanguageFlag(u.preferred_language)} {getLanguageName(u.preferred_language)}
                      </span>
                      {u.secondary_languages?.slice(0, 2).map((l: string) => (
                        <span key={l} className="text-[10px]">{getLanguageFlag(l)}</span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 mt-3">
                  <button onClick={() => startChat(u.user_id)}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-primary text-primary-foreground py-2 rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity">
                    <MessageCircle size={13} /> Message
                  </button>
                  <Link to="/meeting/new"
                    className="flex items-center justify-center gap-1.5 border border-border text-foreground px-3 py-2 rounded-lg text-xs font-medium hover:bg-muted transition-colors">
                    <Globe size={13} />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
