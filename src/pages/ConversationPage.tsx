import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useProfile, useOnlineUsers } from '@/hooks/useProfile';
import { translateMessage, getLanguageName, getLanguageFlag } from '@/lib/translation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Send, Video, Globe, ChevronDown, ChevronUp, Loader2, Hash, Users, Check, CheckCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import UserAvatar from '@/components/UserAvatar';
import StatusDot from '@/components/StatusDot';

interface MessageWithTranslation {
  id: string;
  content: string;
  sender_id: string;
  detected_language: string | null;
  created_at: string;
  status: string;
  translation?: string;
  translating?: boolean;
  showOriginal?: boolean;
  senderName?: string;
  senderAvatar?: string | null;
}

export default function ConversationPage() {
  const { id: conversationId } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { profile: myProfile } = useProfile(user?.id);
  const onlineUsers = useOnlineUsers();
  const { toast } = useToast();
  const [messages, setMessages] = useState<MessageWithTranslation[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [convInfo, setConvInfo] = useState<any>(null);
  const [participants, setParticipants] = useState<any[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user || !conversationId) return;
    loadConversation();
    loadMessages();

    const channel = supabase
      .channel(`msgs:${conversationId}`)
      .on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'messages',
        filter: `conversation_id=eq.${conversationId}`,
      }, (payload) => {
        const msg = payload.new as any;
        if (msg.sender_id !== user.id) handleIncomingMessage(msg);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user, conversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadConversation = async () => {
    if (!conversationId) return;
    const { data: conv } = await supabase.from('conversations').select('*').eq('id', conversationId).single();
    setConvInfo(conv);

    const { data: parts } = await supabase.from('conversation_participants').select('user_id').eq('conversation_id', conversationId);
    if (parts) {
      const { data: profiles } = await supabase.from('profiles').select('*').in('user_id', parts.map(p => p.user_id));
      setParticipants(profiles || []);
    }
  };

  const loadMessages = async () => {
    if (!conversationId || !user) return;
    const { data } = await supabase.from('messages').select('*')
      .eq('conversation_id', conversationId).order('created_at', { ascending: true });
    if (!data) return;

    // Get sender profiles
    const senderIds = [...new Set(data.map(m => m.sender_id))];
    const { data: senderProfiles } = await supabase.from('profiles').select('user_id, full_name, avatar_url')
      .in('user_id', senderIds);
    const profileMap = new Map((senderProfiles || []).map(p => [p.user_id, p]));

    // Get my profile for translation language
    const { data: myP } = await supabase.from('profiles').select('preferred_language, secondary_languages').eq('user_id', user.id).single();
    const myLang = myP?.preferred_language || 'fr';
    const mySecondary = myP?.secondary_languages || [];

    const enriched = await Promise.all(data.map(async (msg) => {
      const sender = profileMap.get(msg.sender_id);
      const base: MessageWithTranslation = {
        ...msg,
        senderName: sender?.full_name,
        senderAvatar: sender?.avatar_url,
      };

      if (msg.sender_id !== user.id && msg.detected_language && msg.detected_language !== myLang && !mySecondary.includes(msg.detected_language)) {
        const { data: trans } = await supabase.from('message_translations')
          .select('translated_content').eq('message_id', msg.id).eq('target_language', myLang).maybeSingle();
        base.translation = trans?.translated_content || undefined;
      }

      return base;
    }));

    setMessages(enriched);
  };

  const handleIncomingMessage = useCallback(async (msg: any) => {
    const { data: sender } = await supabase.from('profiles').select('full_name, avatar_url').eq('user_id', msg.sender_id).single();
    const enriched: MessageWithTranslation = {
      ...msg, translating: true, senderName: sender?.full_name, senderAvatar: sender?.avatar_url,
    };
    setMessages(prev => [...prev, enriched]);

    const myLang = myProfile?.preferred_language || 'fr';
    const mySecondary = myProfile?.secondary_languages || [];

    if (msg.detected_language && msg.detected_language !== myLang && !mySecondary.includes(msg.detected_language)) {
      try {
        const result = await translateMessage(msg.content, myLang);
        await supabase.from('message_translations').insert({
          message_id: msg.id, target_language: myLang, translated_content: result.translated_text,
        });
        setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, translation: result.translated_text, translating: false } : m));
      } catch {
        setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, translating: false } : m));
      }
    } else {
      setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, translating: false } : m));
    }
  }, [myProfile]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !user || !conversationId || sending) return;
    setSending(true);
    const content = newMessage.trim();
    setNewMessage('');
    inputRef.current?.focus();

    try {
      let detectedLang = myProfile?.preferred_language || 'fr';

      // Translate for each participant who speaks a different language
      const otherParticipants = participants.filter(p => p.user_id !== user.id);

      const { data: msg, error } = await supabase.from('messages').insert({
        conversation_id: conversationId, sender_id: user.id, content, detected_language: detectedLang,
      }).select().single();

      if (error) throw error;

      // Translate for other participants asynchronously
      for (const other of otherParticipants) {
        if (other.preferred_language !== detectedLang) {
          try {
            const result = await translateMessage(content, other.preferred_language);
            if (msg) {
              detectedLang = result.detected_language;
              await supabase.from('message_translations').insert({
                message_id: msg.id, target_language: other.preferred_language, translated_content: result.translated_text,
              });
              // Update detected language
              await supabase.from('messages').update({ detected_language: result.detected_language }).eq('id', msg.id);
            }
          } catch (e: any) {
            if (e?.message?.includes('429')) {
              toast({ title: 'Traduction limitée', description: 'Réessayez dans un moment.', variant: 'destructive' });
            }
          }
        }
      }

      if (msg) {
        setMessages(prev => [...prev, { ...msg, senderName: myProfile?.full_name, senderAvatar: myProfile?.avatar_url, detected_language: detectedLang }]);
      }

      await supabase.from('conversations').update({ updated_at: new Date().toISOString() }).eq('id', conversationId);
    } catch (err: any) {
      toast({ title: 'Erreur', description: err.message, variant: 'destructive' });
      setNewMessage(content);
    } finally {
      setSending(false);
    }
  };

  const toggleOriginal = (msgId: string) => {
    setMessages(prev => prev.map(m => m.id === msgId ? { ...m, showOriginal: !m.showOriginal } : m));
  };

  const isMine = (senderId: string) => senderId === user?.id;
  const isGroup = convInfo?.type === 'group';
  const otherUser = !isGroup ? participants.find(p => p.user_id !== user?.id) : null;
  const otherOnline = otherUser ? onlineUsers.has(otherUser.user_id) : false;

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)] md:h-[calc(100vh-1.5rem)] -mx-4 -my-4 md:-mx-8 md:-my-6">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card/90 backdrop-blur-sm flex-shrink-0">
        <Link to="/messages" className="p-2 -ml-2 rounded-lg hover:bg-muted transition-colors">
          <ArrowLeft size={18} />
        </Link>

        {isGroup ? (
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="w-10 h-10 rounded-full bg-hero-gradient flex items-center justify-center flex-shrink-0">
              <Hash size={18} className="text-primary-foreground" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-foreground text-sm truncate">{convInfo?.name}</p>
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <Users size={10} /> {participants.length} participants
              </p>
            </div>
          </div>
        ) : otherUser ? (
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="relative flex-shrink-0">
              <UserAvatar src={otherUser.avatar_url} userId={otherUser.user_id} size="sm" />
              <StatusDot status={otherOnline ? 'online' : 'offline'} size="sm" className="absolute -bottom-0.5 -right-0.5" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-foreground text-sm truncate">{otherUser.full_name}</p>
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                {getLanguageFlag(otherUser.preferred_language)} {getLanguageName(otherUser.preferred_language)}
                {otherOnline && <span className="text-success ml-1">· En ligne</span>}
              </p>
            </div>
          </div>
        ) : null}

        <Link to={`/meeting/new?conversation=${conversationId}`}
          className="flex items-center gap-1.5 bg-accent text-accent-foreground px-3 py-2 rounded-xl text-xs font-semibold hover:opacity-90 transition-opacity flex-shrink-0">
          <Video size={14} /> Meeting
        </Link>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2">
        {messages.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">
            <Globe size={32} className="mx-auto mb-2 text-muted-foreground/30" />
            Envoyez votre premier message !<br />
            <span className="text-xs">La traduction automatique est activée 🌐</span>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => {
            const mine = isMine(msg.sender_id);
            const hasTranslation = !mine && msg.translation;
            const showSender = isGroup && !mine && (idx === 0 || messages[idx - 1].sender_id !== msg.sender_id);

            return (
              <motion.div key={msg.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] md:max-w-[70%]`}>
                  {showSender && (
                    <p className="text-[10px] text-muted-foreground ml-1 mb-0.5 font-medium">{msg.senderName}</p>
                  )}
                  <div className={`rounded-2xl px-3.5 py-2.5 ${
                    mine
                      ? 'bg-primary text-primary-foreground rounded-br-md'
                      : 'bg-card border border-border text-foreground rounded-bl-md shadow-card'
                  }`}>
                    {hasTranslation && !msg.showOriginal ? (
                      <div>
                        <p className="text-[13px] leading-relaxed">{msg.translation}</p>
                        <button onClick={() => toggleOriginal(msg.id)}
                          className={`flex items-center gap-1 text-[10px] mt-1.5 ${mine ? 'text-primary-foreground/50' : 'text-muted-foreground'} hover:opacity-80`}>
                          <Globe size={9} /> Voir l'original ({getLanguageName(msg.detected_language || '')}) <ChevronDown size={9} />
                        </button>
                      </div>
                    ) : (
                      <div>
                        <p className="text-[13px] leading-relaxed">{msg.content}</p>
                        {hasTranslation && (
                          <button onClick={() => toggleOriginal(msg.id)}
                            className={`flex items-center gap-1 text-[10px] mt-1.5 ${mine ? 'text-primary-foreground/50' : 'text-muted-foreground'} hover:opacity-80`}>
                            <Globe size={9} /> Voir traduction <ChevronUp size={9} />
                          </button>
                        )}
                      </div>
                    )}
                    {msg.translating && (
                      <div className="flex items-center gap-1 text-[10px] mt-1 text-muted-foreground">
                        <Loader2 size={9} className="animate-spin" /> Traduction...
                      </div>
                    )}
                  </div>
                  <div className={`flex items-center gap-1.5 mt-0.5 px-1 ${mine ? 'justify-end' : ''}`}>
                    {msg.detected_language && (
                      <span className="text-[9px] text-muted-foreground">{getLanguageFlag(msg.detected_language)}</span>
                    )}
                    <span className="text-[9px] text-muted-foreground">
                      {new Date(msg.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {mine && (
                      <span className="text-[9px] text-muted-foreground">
                        {msg.status === 'read' ? <CheckCheck size={10} className="text-primary" /> : <Check size={10} />}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-3 border-t border-border bg-card/90 backdrop-blur-sm safe-bottom flex-shrink-0">
        <div className="flex gap-2">
          <input ref={inputRef} value={newMessage} onChange={e => setNewMessage(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
            placeholder="Écrivez dans votre langue..."
            className="flex-1 px-4 py-3 bg-background border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
          <button onClick={sendMessage} disabled={!newMessage.trim() || sending}
            className="px-4 py-3 bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-opacity disabled:opacity-40">
            {sending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
          </button>
        </div>
        {myProfile && (
          <p className="text-[10px] text-muted-foreground mt-1 px-1">
            {getLanguageFlag(myProfile.preferred_language)} Traduction auto vers {getLanguageName(myProfile.preferred_language)}
          </p>
        )}
      </div>
    </div>
  );
}
