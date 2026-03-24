import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { supabase } from '@/integrations/supabase/client';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Mic, MicOff, Video as VideoIcon, VideoOff,
  Phone, PhoneOff, Users, Monitor, MessageCircle, Copy, Check, Loader2
} from 'lucide-react';
import UserAvatar from '@/components/UserAvatar';
import StatusDot from '@/components/StatusDot';
import { useToast } from '@/hooks/use-toast';

export default function MeetingPage() {
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const [searchParams] = useSearchParams();
  const conversationId = searchParams.get('conversation');
  const { toast } = useToast();

  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [inCall, setInCall] = useState(false);
  const [copied, setCopied] = useState(false);
  const [otherUser, setOtherUser] = useState<any>(null);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (conversationId && user) {
      supabase.from('conversation_participants').select('user_id').eq('conversation_id', conversationId).neq('user_id', user.id)
        .then(async ({ data }) => {
          if (data?.[0]) {
            const { data: p } = await supabase.from('profiles').select('*').eq('user_id', data[0].user_id).single();
            setOtherUser(p);
          }
        });
    }
  }, [conversationId, user]);

  // Timer for call duration
  useEffect(() => {
    if (!inCall) { setElapsed(0); return; }
    const interval = setInterval(() => setElapsed(prev => prev + 1), 1000);
    return () => clearInterval(interval);
  }, [inCall]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    toast({ title: 'Lien copié !' });
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleCall = () => setInCall(!inCall);

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)] md:h-[calc(100vh-1.5rem)] -mx-4 -my-4 md:-mx-8 md:-my-6 bg-foreground">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 flex-shrink-0">
        <Link to={conversationId ? `/messages/${conversationId}` : '/messages'}
          className="p-2 rounded-lg text-primary-foreground/60 hover:text-primary-foreground hover:bg-primary-foreground/10 transition-colors">
          <ArrowLeft size={18} />
        </Link>
        <div className="flex items-center gap-3">
          {inCall && (
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="text-xs text-accent font-medium flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              {formatTime(elapsed)}
            </motion.span>
          )}
          <div className="flex items-center gap-1.5 bg-primary-foreground/10 px-3 py-1.5 rounded-full">
            <Users size={14} className="text-primary-foreground/60" />
            <span className="text-xs text-primary-foreground/60 font-medium">
              {inCall ? (otherUser ? '2' : '1') : '0'} / {otherUser ? '2' : '1'}
            </span>
          </div>
        </div>
        <button onClick={copyLink}
          className="p-2 rounded-lg text-primary-foreground/60 hover:text-primary-foreground hover:bg-primary-foreground/10 transition-colors">
          {copied ? <Check size={18} /> : <Copy size={18} />}
        </button>
      </div>

      {/* Video Area */}
      <div className="flex-1 px-3 pb-3 flex items-center justify-center">
        {!inCall ? (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center w-full max-w-sm">
            <div className="w-28 h-28 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-5">
              <VideoIcon size={40} className="text-primary" />
            </div>
            <h2 className="text-lg font-bold text-primary-foreground mb-1">
              {otherUser ? `Appeler ${otherUser.full_name}` : 'Prêt pour la réunion ?'}
            </h2>
            <p className="text-primary-foreground/50 text-sm mb-6">
              Vérifiez votre caméra et micro
            </p>

            {/* Preview */}
            <div className="w-full aspect-video max-w-[280px] mx-auto rounded-2xl bg-primary-foreground/5 border border-primary-foreground/10 overflow-hidden mb-6">
              {camOn ? (
                <div className="w-full h-full bg-gradient-to-br from-primary/30 to-accent/20 flex items-center justify-center">
                  <UserAvatar src={profile?.avatar_url} userId={user?.id} size="xl" className="opacity-80" />
                </div>
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <VideoOff size={32} className="text-primary-foreground/20" />
                </div>
              )}
            </div>

            {/* Pre-call controls */}
            <div className="flex items-center justify-center gap-4">
              <button onClick={() => setMicOn(!micOn)}
                className={`p-3.5 rounded-full transition-all ${micOn ? 'bg-primary-foreground/10 text-primary-foreground' : 'bg-destructive text-destructive-foreground'}`}>
                {micOn ? <Mic size={20} /> : <MicOff size={20} />}
              </button>
              <button onClick={() => setCamOn(!camOn)}
                className={`p-3.5 rounded-full transition-all ${camOn ? 'bg-primary-foreground/10 text-primary-foreground' : 'bg-destructive text-destructive-foreground'}`}>
                {camOn ? <VideoIcon size={20} /> : <VideoOff size={20} />}
              </button>
            </div>
          </motion.div>
        ) : (
          <div className="w-full h-full grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Self */}
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              className="relative rounded-2xl bg-primary-foreground/5 border border-primary-foreground/10 overflow-hidden flex items-center justify-center min-h-[200px]">
              <div className="w-full h-full bg-gradient-to-br from-primary/20 to-info/15 flex items-center justify-center">
                {camOn ? (
                  <UserAvatar src={profile?.avatar_url} userId={user?.id} size="xl" className="opacity-70" />
                ) : (
                  <UserAvatar src={profile?.avatar_url} userId={user?.id} size="lg" />
                )}
              </div>
              <div className="absolute bottom-3 left-3 flex items-center gap-2 bg-foreground/60 backdrop-blur-sm px-3 py-1.5 rounded-full">
                <StatusDot status="online" size="sm" />
                <span className="text-xs text-primary-foreground font-medium">Vous</span>
                {!micOn && <MicOff size={12} className="text-destructive" />}
                {!camOn && <VideoOff size={12} className="text-primary-foreground/50" />}
              </div>
            </motion.div>

            {/* Other participant */}
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}
              className="relative rounded-2xl bg-primary-foreground/5 border border-primary-foreground/10 overflow-hidden flex items-center justify-center min-h-[200px]">
              {otherUser ? (
                <>
                  <div className="w-full h-full bg-gradient-to-br from-accent/15 to-warning/10 flex items-center justify-center">
                    <UserAvatar src={otherUser.avatar_url} userId={otherUser.user_id} size="xl" className="opacity-70" />
                  </div>
                  <div className="absolute bottom-3 left-3 flex items-center gap-2 bg-foreground/60 backdrop-blur-sm px-3 py-1.5 rounded-full">
                    <Loader2 size={10} className="text-primary-foreground animate-spin" />
                    <span className="text-xs text-primary-foreground font-medium">{otherUser.full_name}</span>
                  </div>
                </>
              ) : (
                <div className="text-center">
                  <Users size={40} className="text-primary-foreground/15 mx-auto mb-2" />
                  <p className="text-xs text-primary-foreground/30">En attente...</p>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="px-4 py-4 pb-6 safe-bottom flex-shrink-0">
        <div className="flex items-center justify-center gap-4">
          <button onClick={() => setMicOn(!micOn)}
            className={`p-3.5 rounded-full transition-all ${micOn ? 'bg-primary-foreground/10 text-primary-foreground' : 'bg-destructive text-destructive-foreground'}`}>
            {micOn ? <Mic size={20} /> : <MicOff size={20} />}
          </button>
          <button onClick={() => setCamOn(!camOn)}
            className={`p-3.5 rounded-full transition-all ${camOn ? 'bg-primary-foreground/10 text-primary-foreground' : 'bg-destructive text-destructive-foreground'}`}>
            {camOn ? <VideoIcon size={20} /> : <VideoOff size={20} />}
          </button>
          {inCall && (
            <button className="p-3.5 rounded-full bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20 transition-colors">
              <Monitor size={20} />
            </button>
          )}
          <button onClick={toggleCall}
            className={`p-4 rounded-full transition-all shadow-lg ${inCall ? 'bg-destructive text-destructive-foreground' : 'bg-success text-success-foreground'}`}>
            {inCall ? <PhoneOff size={22} /> : <Phone size={22} />}
          </button>
        </div>
      </div>
    </div>
  );
}
