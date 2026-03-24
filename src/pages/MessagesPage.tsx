import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useOnlineUsers } from '@/hooks/useProfile';
import { getLanguageFlag } from '@/lib/translation';
import { motion } from 'framer-motion';
import { MessageCircle, Users, Plus, Search, Hash, X, Loader2, Check } from 'lucide-react';
import UserAvatar from '@/components/UserAvatar';
import StatusDot from '@/components/StatusDot';

interface ConversationItem {
  id: string;
  type: string;
  name: string | null;
  updated_at: string;
  participants: { user_id: string; full_name: string; avatar_url: string | null; online_status: string; preferred_language: string }[];
  lastMessage?: { content: string; created_at: string; sender_id: string };
}

export default function MessagesPage() {
  const { user } = useAuth();
  const onlineUsers = useOnlineUsers();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<'new-private' | 'new-group' | null>(null);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [groupName, setGroupName] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [creating, setCreating] = useState(false);

  useEffect(() => { if (user) loadConversations(); }, [user]);

  const loadConversations = async () => {
    if (!user) return;
    const { data: participations } = await supabase
      .from('conversation_participants').select('conversation_id').eq('user_id', user.id);
    if (!participations?.length) { setLoading(false); return; }

    const convIds = participations.map(p => p.conversation_id);
    const { data: convs } = await supabase
      .from('conversations').select('*').in('id', convIds).order('updated_at', { ascending: false });
    if (!convs) { setLoading(false); return; }

    const enriched: ConversationItem[] = [];
    for (const conv of convs) {
      const { data: parts } = await supabase
        .from('conversation_participants').select('user_id').eq('conversation_id', conv.id);
      const userIds = parts?.map(p => p.user_id) || [];
      const { data: profiles } = await supabase
        .from('profiles').select('user_id, full_name, avatar_url, online_status, preferred_language')
        .in('user_id', userIds);
      const { data: msgs } = await supabase
        .from('messages').select('content, created_at, sender_id')
        .eq('conversation_id', conv.id).order('created_at', { ascending: false }).limit(1);

      enriched.push({
        ...conv,
        participants: (profiles || []) as any,
        lastMessage: msgs?.[0] || undefined,
      });
    }
    setConversations(enriched);
    setLoading(false);
  };

  const openNewModal = async (type: 'new-private' | 'new-group') => {
    if (!user) return;
    const { data } = await supabase.from('profiles').select('*').neq('user_id', user.id);
    setAllUsers(data || []);
    setSelectedUsers([]);
    setGroupName('');
    setModal(type);
  };

  const startPrivateChat = async (otherUserId: string) => {
    if (!user) return;
    setCreating(true);
    // Check existing private conversation
    const { data: myParts } = await supabase
      .from('conversation_participants').select('conversation_id').eq('user_id', user.id);
    if (myParts) {
      for (const mp of myParts) {
        const { data: otherPart } = await supabase
          .from('conversation_participants').select('user_id')
          .eq('conversation_id', mp.conversation_id).eq('user_id', otherUserId);
        if (otherPart?.length) {
          const { data: conv } = await supabase
            .from('conversations').select('type')
            .eq('id', mp.conversation_id).eq('type', 'private').maybeSingle();
          if (conv) { setModal(null); setCreating(false); navigate(`/messages/${mp.conversation_id}`); return; }
        }
      }
    }
    const { data: conv } = await supabase
      .from('conversations').insert({ type: 'private', created_by: user.id }).select().single();
    if (conv) {
      await supabase.from('conversation_participants').insert([
        { conversation_id: conv.id, user_id: user.id },
        { conversation_id: conv.id, user_id: otherUserId },
      ]);
      setModal(null); setCreating(false); navigate(`/messages/${conv.id}`);
    }
    setCreating(false);
  };

  const createGroupChat = async () => {
    if (!user || !groupName.trim() || selectedUsers.length < 1) return;
    setCreating(true);
    const { data: conv } = await supabase
      .from('conversations').insert({ type: 'group', name: groupName.trim(), created_by: user.id }).select().single();
    if (conv) {
      await supabase.from('conversation_participants').insert([
        { conversation_id: conv.id, user_id: user.id },
        ...selectedUsers.map(uid => ({ conversation_id: conv.id, user_id: uid })),
      ]);
      setModal(null); setCreating(false); navigate(`/messages/${conv.id}`);
    }
    setCreating(false);
  };

  const getOtherParticipant = (conv: ConversationItem) =>
    conv.participants.find(p => p.user_id !== user?.id) || null;

  const getConvName = (conv: ConversationItem) => {
    if (conv.type === 'group') return conv.name || 'Groupe';
    const other = getOtherParticipant(conv);
    return other?.full_name || 'Utilisateur';
  };

  const getConvAvatar = (conv: ConversationItem) => {
    if (conv.type === 'group') return null;
    const other = getOtherParticipant(conv);
    return other;
  };

  const filtered = conversations.filter(c => {
    if (!search) return true;
    return getConvName(c).toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <MessageCircle size={20} className="text-primary" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-foreground">Messages</h1>
            <p className="text-muted-foreground text-xs">Conversations multilingues</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => openNewModal('new-group')}
            className="flex items-center gap-1.5 border border-border px-3 py-2 rounded-xl text-xs font-medium text-foreground hover:bg-muted transition-colors">
            <Hash size={14} /> Groupe
          </button>
          <button onClick={() => openNewModal('new-private')}
            className="flex items-center gap-1.5 bg-primary text-primary-foreground px-3 py-2 rounded-xl text-xs font-semibold hover:opacity-90 transition-opacity">
            <Plus size={14} /> Nouveau
          </button>
        </div>
      </motion.div>

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher..."
          className="w-full pl-10 pr-4 py-3 bg-card border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4 bg-foreground/20" onClick={() => setModal(null)}>
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }}
            className="bg-card border border-border rounded-t-2xl md:rounded-2xl p-5 w-full max-w-md shadow-elevated max-h-[80vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}>

            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-foreground flex items-center gap-2">
                {modal === 'new-group' ? <><Hash size={18} /> Nouveau groupe</> : <><Users size={18} /> Nouvelle conversation</>}
              </h3>
              <button onClick={() => setModal(null)} className="p-1.5 rounded-lg hover:bg-muted"><X size={16} /></button>
            </div>

            {modal === 'new-group' && (
              <input value={groupName} onChange={e => setGroupName(e.target.value)} placeholder="Nom du groupe..."
                className="w-full px-4 py-3 bg-background border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 mb-3" />
            )}

            {allUsers.length === 0 ? (
              <p className="text-sm text-muted-foreground py-8 text-center">Aucun utilisateur trouvé</p>
            ) : (
              <div className="space-y-1">
                {allUsers.map(u => {
                  const isSelected = selectedUsers.includes(u.user_id);
                  const isOnline = onlineUsers.has(u.user_id);
                  return (
                    <button key={u.user_id}
                      onClick={() => modal === 'new-private'
                        ? startPrivateChat(u.user_id)
                        : setSelectedUsers(prev => isSelected ? prev.filter(id => id !== u.user_id) : [...prev, u.user_id])
                      }
                      disabled={creating}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl transition-colors text-left ${
                        isSelected ? 'bg-primary/10 border border-primary/30' : 'hover:bg-muted border border-transparent'
                      }`}>
                      <div className="relative flex-shrink-0">
                        <UserAvatar src={u.avatar_url} userId={u.user_id} size="sm" />
                        <StatusDot status={isOnline ? 'online' : 'offline'} size="sm" className="absolute -bottom-0.5 -right-0.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-foreground truncate">{u.full_name}</p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          {getLanguageFlag(u.preferred_language)} {u.preferred_language?.toUpperCase()}
                        </p>
                      </div>
                      {modal === 'new-group' && isSelected && (
                        <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                          <Check size={12} className="text-primary-foreground" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {modal === 'new-group' && selectedUsers.length > 0 && (
              <button onClick={createGroupChat} disabled={creating || !groupName.trim()}
                className="w-full mt-4 flex items-center justify-center gap-2 bg-primary text-primary-foreground py-3 rounded-xl font-semibold text-sm disabled:opacity-50">
                {creating ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
                Créer le groupe ({selectedUsers.length} participants)
              </button>
            )}
          </motion.div>
        </div>
      )}

      {/* Conversation List */}
      {loading ? (
        <div className="flex items-center justify-center py-16"><Loader2 size={24} className="animate-spin text-primary" /></div>
      ) : filtered.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="text-center py-16 bg-card rounded-2xl border border-border">
          <MessageCircle size={48} className="mx-auto text-muted-foreground/20 mb-4" />
          <h3 className="font-semibold text-foreground mb-1">Aucune conversation</h3>
          <p className="text-sm text-muted-foreground mb-5">Commencez une nouvelle conversation multilingue</p>
          <div className="flex justify-center gap-3">
            <button onClick={() => openNewModal('new-private')}
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl text-sm font-semibold">
              <Plus size={16} /> Chat privé
            </button>
            <button onClick={() => openNewModal('new-group')}
              className="inline-flex items-center gap-2 border border-border text-foreground px-4 py-2.5 rounded-xl text-sm font-medium">
              <Hash size={16} /> Groupe
            </button>
          </div>
        </motion.div>
      ) : (
        <div className="space-y-1">
          {filtered.map((conv, i) => {
            const other = getConvAvatar(conv);
            const isOnline = other ? onlineUsers.has(other.user_id) : false;

            return (
              <motion.div key={conv.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
                <Link to={`/messages/${conv.id}`}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-card border border-transparent hover:border-border hover:shadow-card transition-all">
                  <div className="relative flex-shrink-0">
                    {conv.type === 'group' ? (
                      <div className="w-12 h-12 rounded-full bg-hero-gradient flex items-center justify-center">
                        <Hash size={20} className="text-primary-foreground" />
                      </div>
                    ) : (
                      <>
                        <UserAvatar src={other?.avatar_url} userId={other?.user_id} name={other?.full_name} size="md" />
                        <StatusDot status={isOnline ? 'online' : 'offline'} size="sm" className="absolute bottom-0 right-0" />
                      </>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-foreground text-sm truncate flex items-center gap-1.5">
                        {getConvName(conv)}
                        {conv.type === 'private' && other && (
                          <span className="text-[10px]">{getLanguageFlag(other.preferred_language)}</span>
                        )}
                      </p>
                      {conv.lastMessage && (
                        <span className="text-[10px] text-muted-foreground flex-shrink-0">
                          {new Date(conv.lastMessage.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {conv.lastMessage?.content || 'Aucun message encore'}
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
