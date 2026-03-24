import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { translateMessage, getLanguageName } from '@/lib/translation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Send, Video, Globe, ChevronDown, ChevronUp, Loader2, Circle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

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
}

export default function ConversationPage() {
  const { id: conversationId } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const [messages, setMessages] = useState<MessageWithTranslation[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [otherUser, setOtherUser] = useState<any>(null);
  const [myProfile, setMyProfile] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user || !conversationId) return;
    loadProfile();
    loadOtherUser();
    loadMessages();

    const channel = supabase
      .channel(`messages:${conversationId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${conversationId}`,
      }, (payload) => {
        const msg = payload.new as any;
        if (msg.sender_id !== user.id) {
          handleNewMessage(msg);
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user, conversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadProfile = async () => {
    if (!user) return;
    const { data } = await supabase.from('profiles').select('*').eq('user_id', user.id).single();
    setMyProfile(data);
  };

  const loadOtherUser = async () => {
    if (!user || !conversationId) return;
    const { data: parts } = await supabase
      .from('conversation_participants')
      .select('user_id')
      .eq('conversation_id', conversationId)
      .neq('user_id', user.id);
    if (parts?.[0]) {
      const { data: profile } = await supabase.from('profiles').select('*').eq('user_id', parts[0].user_id).single();
      setOtherUser(profile);
    }
  };

  const loadMessages = async () => {
    if (!conversationId) return;
    const { data } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (data) {
      const enriched = await Promise.all(
        data.map(async (msg) => {
          if (msg.sender_id !== user?.id && myProfile?.preferred_language) {
            const { data: trans } = await supabase
              .from('message_translations')
              .select('translated_content')
              .eq('message_id', msg.id)
              .eq('target_language', myProfile.preferred_language)
              .maybeSingle();
            return { ...msg, translation: trans?.translated_content || undefined };
          }
          return msg;
        })
      );
      setMessages(enriched);
    }
  };

  const handleNewMessage = async (msg: any) => {
    const enriched: MessageWithTranslation = { ...msg, translating: true };
    setMessages(prev => [...prev, enriched]);

    if (myProfile?.preferred_language && msg.detected_language !== myProfile.preferred_language) {
      try {
        const result = await translateMessage(msg.content, myProfile.preferred_language);
        await supabase.from('message_translations').insert({
          message_id: msg.id,
          target_language: myProfile.preferred_language,
          translated_content: result.translated_text,
        });
        setMessages(prev => prev.map(m =>
          m.id === msg.id ? { ...m, translation: result.translated_text, translating: false } : m
        ));
      } catch {
        setMessages(prev => prev.map(m =>
          m.id === msg.id ? { ...m, translating: false } : m
        ));
      }
    } else {
      setMessages(prev => prev.map(m =>
        m.id === msg.id ? { ...m, translating: false } : m
      ));
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !user || !conversationId || sending) return;
    setSending(true);
    const content = newMessage.trim();
    setNewMessage('');

    try {
      // Detect language and translate for the other user
      let detectedLang = myProfile?.preferred_language || 'fr';
      let translationForOther: string | undefined;

      if (otherUser?.preferred_language && otherUser.preferred_language !== myProfile?.preferred_language) {
        try {
          const result = await translateMessage(content, otherUser.preferred_language);
          detectedLang = result.detected_language;
          translationForOther = result.translated_text;
        } catch (e: any) {
          console.error('Translation failed:', e);
          if (e?.message?.includes('429') || e?.context?.status === 429) {
            toast({ title: 'Limite atteinte', description: 'Traduction temporairement indisponible. Réessayez dans un moment.', variant: 'destructive' });
          }
        }
      }

      const { data: msg, error } = await supabase
        .from('messages')
        .insert({
          conversation_id: conversationId,
          sender_id: user.id,
          content,
          detected_language: detectedLang,
        })
        .select()
        .single();

      if (error) throw error;

      if (msg && translationForOther) {
        await supabase.from('message_translations').insert({
          message_id: msg.id,
          target_language: otherUser.preferred_language,
          translated_content: translationForOther,
        });
      }

      setMessages(prev => [...prev, { ...msg!, translation: undefined }]);

      // Update conversation timestamp
      await supabase.from('conversations').update({ updated_at: new Date().toISOString() }).eq('id', conversationId);
    } catch (err: any) {
      toast({ title: 'Erreur', description: err.message, variant: 'destructive' });
      setNewMessage(content);
    } finally {
      setSending(false);
    }
  };

  const toggleOriginal = (msgId: string) => {
    setMessages(prev => prev.map(m =>
      m.id === msgId ? { ...m, showOriginal: !m.showOriginal } : m
    ));
  };

  const isMine = (senderId: string) => senderId === user?.id;

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] md:h-[calc(100vh-2rem)] -m-4 md:-m-8">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-border bg-card/80 backdrop-blur-sm">
        <Link to="/messages" className="p-2 rounded-lg hover:bg-muted transition-colors">
          <ArrowLeft size={18} />
        </Link>
        {otherUser && (
          <>
            <div className="relative">
              <img
                src={otherUser.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${otherUser.user_id}`}
                alt=""
                className="w-10 h-10 rounded-full bg-muted"
              />
              <Circle
                size={10}
                className={`absolute bottom-0 right-0 fill-current ${otherUser.online_status === 'online' ? 'text-success' : 'text-muted-foreground/30'}`}
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-foreground text-sm truncate">{otherUser.full_name}</p>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Globe size={12} />
                {getLanguageName(otherUser.preferred_language)}
              </div>
            </div>
          </>
        )}
        <Link
          to={`/meeting/new?conversation=${conversationId}`}
          className="flex items-center gap-1.5 bg-accent text-accent-foreground px-3 py-2 rounded-xl text-xs font-semibold hover:opacity-90 transition-opacity"
        >
          <Video size={14} />
          Meeting
        </Link>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        <AnimatePresence>
          {messages.map((msg) => {
            const mine = isMine(msg.sender_id);
            const hasTranslation = !mine && msg.translation;

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[80%] ${mine ? 'order-1' : ''}`}>
                  <div
                    className={`rounded-2xl px-4 py-2.5 ${
                      mine
                        ? 'bg-primary text-primary-foreground rounded-br-md'
                        : 'bg-card border border-border text-foreground rounded-bl-md'
                    }`}
                  >
                    {/* Show translation or original */}
                    {hasTranslation && !msg.showOriginal ? (
                      <div>
                        <p className="text-sm">{msg.translation}</p>
                        <button
                          onClick={() => toggleOriginal(msg.id)}
                          className={`flex items-center gap-1 text-[10px] mt-1 ${mine ? 'text-primary-foreground/60' : 'text-muted-foreground'}`}
                        >
                          <Globe size={10} />
                          Voir l'original ({getLanguageName(msg.detected_language || '')})
                          <ChevronDown size={10} />
                        </button>
                      </div>
                    ) : (
                      <div>
                        <p className="text-sm">{msg.content}</p>
                        {hasTranslation && (
                          <button
                            onClick={() => toggleOriginal(msg.id)}
                            className={`flex items-center gap-1 text-[10px] mt-1 ${mine ? 'text-primary-foreground/60' : 'text-muted-foreground'}`}
                          >
                            <Globe size={10} />
                            Voir la traduction
                            <ChevronUp size={10} />
                          </button>
                        )}
                      </div>
                    )}

                    {msg.translating && (
                      <div className="flex items-center gap-1 text-[10px] mt-1 text-muted-foreground">
                        <Loader2 size={10} className="animate-spin" /> Traduction...
                      </div>
                    )}
                  </div>

                  <div className={`flex items-center gap-2 mt-0.5 px-1 ${mine ? 'justify-end' : ''}`}>
                    {msg.detected_language && (
                      <span className="text-[10px] text-muted-foreground">
                        {getLanguageName(msg.detected_language)}
                      </span>
                    )}
                    <span className="text-[10px] text-muted-foreground">
                      {new Date(msg.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-border bg-card/80 backdrop-blur-sm">
        <div className="flex gap-2">
          <input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
            placeholder="Écrivez dans votre langue..."
            className="flex-1 px-4 py-3 bg-background border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
          <button
            onClick={sendMessage}
            disabled={!newMessage.trim() || sending}
            className="px-4 py-3 bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {sending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
          </button>
        </div>
        {myProfile && (
          <p className="text-[10px] text-muted-foreground mt-1.5 px-1">
            🌐 Vous écrivez en {getLanguageName(myProfile.preferred_language)} · Traduction automatique activée
          </p>
        )}
      </div>
    </div>
  );
}
