import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { motion } from 'framer-motion';
import { MessageCircle, Users, Plus, Search, Circle } from 'lucide-react';

interface ConversationItem {
  id: string;
  type: string;
  name: string | null;
  updated_at: string;
  participants: { user_id: string; profile: { full_name: string; avatar_url: string | null; online_status: string; preferred_language: string } }[];
  lastMessage?: { content: string; created_at: string };
}

export default function MessagesPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showNewChat, setShowNewChat] = useState(false);
  const [allUsers, setAllUsers] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    loadConversations();
  }, [user]);

  const loadConversations = async () => {
    if (!user) return;
    const { data: participations } = await supabase
      .from('conversation_participants')
      .select('conversation_id')
      .eq('user_id', user.id);

    if (!participations?.length) { setLoading(false); return; }

    const convIds = participations.map(p => p.conversation_id);
    const { data: convs } = await supabase
      .from('conversations')
      .select('*')
      .in('id', convIds)
      .order('updated_at', { ascending: false });

    if (!convs) { setLoading(false); return; }

    const enriched: ConversationItem[] = [];
    for (const conv of convs) {
      const { data: parts } = await supabase
        .from('conversation_participants')
        .select('user_id')
        .eq('conversation_id', conv.id);

      const userIds = parts?.map(p => p.user_id) || [];
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, full_name, avatar_url, online_status, preferred_language')
        .in('user_id', userIds);

      const { data: msgs } = await supabase
        .from('messages')
        .select('content, created_at')
        .eq('conversation_id', conv.id)
        .order('created_at', { ascending: false })
        .limit(1);

      enriched.push({
        ...conv,
        participants: (profiles || []).map(p => ({ user_id: p.user_id, profile: p })),
        lastMessage: msgs?.[0] || undefined,
      });
    }

    setConversations(enriched);
    setLoading(false);
  };

  const loadUsers = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .neq('user_id', user.id);
    setAllUsers(data || []);
    setShowNewChat(true);
  };

  const startConversation = async (otherUserId: string) => {
    if (!user) return;
    // Check if private conversation already exists
    const { data: myConvs } = await supabase
      .from('conversation_participants')
      .select('conversation_id')
      .eq('user_id', user.id);

    if (myConvs) {
      for (const mc of myConvs) {
        const { data: otherPart } = await supabase
          .from('conversation_participants')
          .select('user_id')
          .eq('conversation_id', mc.conversation_id)
          .eq('user_id', otherUserId);
        
        if (otherPart?.length) {
          const { data: conv } = await supabase
            .from('conversations')
            .select('type')
            .eq('id', mc.conversation_id)
            .eq('type', 'private')
            .single();
          if (conv) {
            setShowNewChat(false);
            window.location.href = `/messages/${mc.conversation_id}`;
            return;
          }
        }
      }
    }

    const { data: conv } = await supabase
      .from('conversations')
      .insert({ type: 'private', created_by: user.id })
      .select()
      .single();

    if (conv) {
      await supabase.from('conversation_participants').insert([
        { conversation_id: conv.id, user_id: user.id },
        { conversation_id: conv.id, user_id: otherUserId },
      ]);
      setShowNewChat(false);
      window.location.href = `/messages/${conv.id}`;
    }
  };

  const getOtherParticipant = (conv: ConversationItem) => {
    if (!user) return null;
    return conv.participants.find(p => p.user_id !== user.id)?.profile || null;
  };

  const statusColor = (s: string) => s === 'online' ? 'text-success' : s === 'away' ? 'text-warning' : 'text-muted-foreground/30';

  const filtered = conversations.filter(c => {
    if (!search) return true;
    const other = getOtherParticipant(c);
    return other?.full_name?.toLowerCase().includes(search.toLowerCase()) || c.name?.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="space-y-4">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <MessageCircle size={20} className="text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Messages</h1>
            <p className="text-muted-foreground text-sm">Conversations multilingues</p>
          </div>
        </div>
        <button onClick={loadUsers} className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">
          <Plus size={16} /> Nouveau
        </button>
      </motion.div>

      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher une conversation..."
          className="w-full pl-10 pr-4 py-3 bg-card border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
      </div>

      {/* New chat modal */}
      {showNewChat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/20" onClick={() => setShowNewChat(false)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card border border-border rounded-2xl p-4 w-full max-w-sm shadow-elevated"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-bold text-foreground mb-3 flex items-center gap-2"><Users size={18} /> Nouvelle conversation</h3>
            {allUsers.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">Aucun utilisateur trouvé</p>
            ) : (
              <div className="space-y-1 max-h-60 overflow-y-auto">
                {allUsers.map(u => (
                  <button
                    key={u.user_id}
                    onClick={() => startConversation(u.user_id)}
                    className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-muted transition-colors text-left"
                  >
                    <div className="relative">
                      <img src={u.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.user_id}`} alt="" className="w-10 h-10 rounded-full bg-muted" />
                      <Circle size={10} className={`absolute -bottom-0.5 -right-0.5 fill-current ${statusColor(u.online_status)}`} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{u.full_name}</p>
                      <p className="text-xs text-muted-foreground">{u.preferred_language?.toUpperCase()}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-muted-foreground text-sm">Chargement...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 bg-card rounded-2xl border border-border">
          <MessageCircle size={40} className="mx-auto text-muted-foreground/30 mb-3" />
          <h3 className="font-semibold text-foreground mb-1">Aucune conversation</h3>
          <p className="text-sm text-muted-foreground mb-4">Commencez une nouvelle conversation multilingue</p>
          <button onClick={loadUsers} className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-xl text-sm font-semibold">
            <Plus size={16} /> Nouvelle conversation
          </button>
        </div>
      ) : (
        <div className="space-y-1">
          {filtered.map((conv, i) => {
            const other = getOtherParticipant(conv);
            return (
              <motion.div key={conv.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                <Link
                  to={`/messages/${conv.id}`}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-card border border-transparent hover:border-border transition-all"
                >
                  <div className="relative flex-shrink-0">
                    <img
                      src={other?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${other?.full_name}`}
                      alt=""
                      className="w-12 h-12 rounded-full bg-muted"
                    />
                    <Circle size={10} className={`absolute bottom-0 right-0 fill-current ${statusColor(other?.online_status || 'offline')}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-foreground text-sm truncate">
                        {conv.type === 'group' ? conv.name : other?.full_name || 'Utilisateur'}
                      </p>
                      {conv.lastMessage && (
                        <span className="text-xs text-muted-foreground flex-shrink-0">
                          {new Date(conv.lastMessage.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {conv.lastMessage?.content || 'Aucun message'}
                    </p>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
