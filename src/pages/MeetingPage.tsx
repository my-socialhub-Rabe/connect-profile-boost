import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Mic, MicOff, Video as VideoIcon, VideoOff,
  Phone, PhoneOff, Users, Monitor, MessageCircle
} from 'lucide-react';

export default function MeetingPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const conversationId = searchParams.get('conversation');
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [inCall, setInCall] = useState(false);
  const [showChat, setShowChat] = useState(false);

  const toggleCall = () => setInCall(!inCall);

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] md:h-[calc(100vh-2rem)] -m-4 md:-m-8 bg-foreground">
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <Link
          to={conversationId ? `/messages/${conversationId}` : '/messages'}
          className="p-2 rounded-lg text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/10 transition-colors"
        >
          <ArrowLeft size={18} />
        </Link>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-primary-foreground/10 px-3 py-1.5 rounded-full">
            <Users size={14} className="text-primary-foreground/70" />
            <span className="text-xs text-primary-foreground/70 font-medium">
              {inCall ? '2 participants' : 'En attente...'}
            </span>
          </div>
          {inCall && (
            <span className="text-xs text-accent font-medium animate-pulse">● En direct</span>
          )}
        </div>
        <button
          onClick={() => setShowChat(!showChat)}
          className="p-2 rounded-lg text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/10 transition-colors"
        >
          <MessageCircle size={18} />
        </button>
      </div>

      {/* Video Grid */}
      <div className="flex-1 p-4 flex items-center justify-center">
        {!inCall ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <div className="w-32 h-32 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6">
              <VideoIcon size={48} className="text-primary" />
            </div>
            <h2 className="text-xl font-bold text-primary-foreground mb-2">Prêt pour la réunion ?</h2>
            <p className="text-primary-foreground/60 text-sm mb-6">
              Vérifiez votre caméra et micro avant de rejoindre
            </p>

            <div className="flex items-center justify-center gap-4 mb-8">
              <div className="w-48 h-36 rounded-2xl bg-primary-foreground/5 border border-primary-foreground/10 flex items-center justify-center overflow-hidden">
                {camOn ? (
                  <div className="w-full h-full bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center">
                    <span className="text-primary-foreground text-3xl font-bold">
                      {user?.email?.[0].toUpperCase()}
                    </span>
                  </div>
                ) : (
                  <VideoOff size={24} className="text-primary-foreground/30" />
                )}
              </div>
            </div>

            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => setMicOn(!micOn)}
                className={`p-3.5 rounded-full transition-colors ${micOn ? 'bg-primary-foreground/10 text-primary-foreground' : 'bg-destructive text-destructive-foreground'}`}
              >
                {micOn ? <Mic size={20} /> : <MicOff size={20} />}
              </button>
              <button
                onClick={() => setCamOn(!camOn)}
                className={`p-3.5 rounded-full transition-colors ${camOn ? 'bg-primary-foreground/10 text-primary-foreground' : 'bg-destructive text-destructive-foreground'}`}
              >
                {camOn ? <VideoIcon size={20} /> : <VideoOff size={20} />}
              </button>
            </div>
          </motion.div>
        ) : (
          <div className="w-full h-full grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Main participant */}
            <div className="relative rounded-2xl bg-primary-foreground/5 border border-primary-foreground/10 overflow-hidden flex items-center justify-center">
              <div className="w-full h-full bg-gradient-to-br from-primary/20 to-info/20 flex items-center justify-center">
                <span className="text-primary-foreground text-5xl font-bold">
                  {user?.email?.[0].toUpperCase()}
                </span>
              </div>
              <div className="absolute bottom-3 left-3 flex items-center gap-2 bg-foreground/60 backdrop-blur-sm px-3 py-1.5 rounded-full">
                <span className="text-xs text-primary-foreground font-medium">Vous</span>
                {!micOn && <MicOff size={12} className="text-destructive" />}
              </div>
            </div>
            {/* Other participant placeholder */}
            <div className="relative rounded-2xl bg-primary-foreground/5 border border-primary-foreground/10 overflow-hidden flex items-center justify-center">
              <div className="w-full h-full bg-gradient-to-br from-accent/20 to-warning/20 flex items-center justify-center">
                <Users size={48} className="text-primary-foreground/30" />
              </div>
              <div className="absolute bottom-3 left-3 flex items-center gap-2 bg-foreground/60 backdrop-blur-sm px-3 py-1.5 rounded-full">
                <span className="text-xs text-primary-foreground font-medium">En attente...</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="p-4 pb-6">
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={() => setMicOn(!micOn)}
            className={`p-3.5 rounded-full transition-colors ${micOn ? 'bg-primary-foreground/10 text-primary-foreground' : 'bg-destructive text-destructive-foreground'}`}
          >
            {micOn ? <Mic size={20} /> : <MicOff size={20} />}
          </button>
          <button
            onClick={() => setCamOn(!camOn)}
            className={`p-3.5 rounded-full transition-colors ${camOn ? 'bg-primary-foreground/10 text-primary-foreground' : 'bg-destructive text-destructive-foreground'}`}
          >
            {camOn ? <VideoIcon size={20} /> : <VideoOff size={20} />}
          </button>
          {inCall && (
            <button className="p-3.5 rounded-full bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20 transition-colors">
              <Monitor size={20} />
            </button>
          )}
          <button
            onClick={toggleCall}
            className={`p-4 rounded-full ${inCall ? 'bg-destructive text-destructive-foreground' : 'bg-success text-success-foreground'}`}
          >
            {inCall ? <PhoneOff size={22} /> : <Phone size={22} />}
          </button>
        </div>
      </div>
    </div>
  );
}
