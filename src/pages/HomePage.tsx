import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, TrendingUp, MessageCircle, Globe, Video, Users } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useProfile, useOnlineUsers } from '@/hooks/useProfile';
import UserAvatar from '@/components/UserAvatar';
import StatusDot from '@/components/StatusDot';
import { trendingTags } from '@/data/mockData';

export default function HomePage() {
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const onlineUsers = useOnlineUsers();

  const features = [
    { icon: MessageCircle, label: 'Chat multilingue', desc: 'Traduction automatique en temps réel', to: '/messages', color: 'bg-primary/10 text-primary' },
    { icon: Video, label: 'Réunions vidéo', desc: 'Appels audio/vidéo directs', to: '/meeting/new', color: 'bg-accent/10 text-accent' },
    { icon: Globe, label: 'Langues', desc: 'Configurez vos préférences', to: '/profile', color: 'bg-info/10 text-info' },
    { icon: Users, label: 'Explorer', desc: 'Découvrez la communauté', to: '/explore', color: 'bg-success/10 text-success' },
  ];

  return (
    <div className="space-y-6">
      {/* Hero */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="relative bg-hero-gradient rounded-2xl p-6 md:p-8 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.15),transparent_60%)]" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 bg-primary-foreground/15 backdrop-blur-sm px-3 py-1.5 rounded-full text-primary-foreground text-xs font-medium mb-3">
            <Sparkles size={13} /> Traduction IA intégrée ✨
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-primary-foreground leading-tight mb-1.5">
            Partagez. <span className="text-warning">Inspirez.</span><br />Connectez.
          </h1>
          <p className="text-primary-foreground/75 max-w-md text-sm mb-5">
            Communiquez en temps réel dans n'importe quelle langue. Chaque message est traduit automatiquement.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <Link to="/messages" className="inline-flex items-center gap-2 bg-primary-foreground text-primary font-semibold text-sm px-5 py-2.5 rounded-xl hover:opacity-90 transition-opacity">
              <MessageCircle size={16} /> Commencer un chat
            </Link>
            <Link to="/explore" className="inline-flex items-center gap-2 border border-primary-foreground/30 text-primary-foreground font-medium text-sm px-5 py-2.5 rounded-xl hover:bg-primary-foreground/10 transition-colors">
              Explorer <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </motion.section>

      {/* Online Users */}
      {onlineUsers.size > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-3">
            <StatusDot status="online" size="sm" />
            <h2 className="text-sm font-semibold text-foreground">{onlineUsers.size} en ligne</h2>
          </div>
        </section>
      )}

      {/* Feature Cards */}
      <section>
        <h2 className="font-bold text-foreground mb-3">Fonctionnalités</h2>
        <div className="grid grid-cols-2 gap-3">
          {features.map((f, i) => (
            <motion.div key={f.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              <Link to={f.to} className="block bg-card border border-border rounded-xl p-4 shadow-card hover:shadow-elevated transition-shadow">
                <div className={`w-9 h-9 rounded-lg ${f.color} flex items-center justify-center mb-2.5`}>
                  <f.icon size={18} />
                </div>
                <p className="font-semibold text-foreground text-sm">{f.label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{f.desc}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Trending Tags */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp size={16} className="text-accent" />
          <h2 className="font-bold text-foreground text-sm">Tendances</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {trendingTags.map(tag => (
            <span key={tag} className="text-xs font-medium bg-secondary text-secondary-foreground px-3 py-1.5 rounded-full cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors">
              {tag}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
