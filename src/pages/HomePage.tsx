import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, TrendingUp, Plus } from 'lucide-react';
import { publications, users, trendingTags, currentUser } from '@/data/mockData';
import PublicationCard from '@/components/PublicationCard';

export default function HomePage() {
  return (
    <div className="space-y-8">
      {/* Hero */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative bg-hero-gradient rounded-2xl p-8 md:p-10 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.15),transparent_60%)]" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 bg-primary-foreground/15 backdrop-blur-sm px-3 py-1.5 rounded-full text-primary-foreground text-xs font-medium mb-4">
            <Sparkles size={14} />
            Nouveau : Assistant IA intégré ✨
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-primary-foreground leading-tight mb-2">
            Partagez. <span className="text-warning">Inspirez.</span>
            <br />Connectez.
          </h1>
          <p className="text-primary-foreground/80 max-w-md text-sm md:text-base mb-6">
            La plateforme créative pour vos articles, images, vidéos, et bien plus encore.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/publications" className="inline-flex items-center gap-2 bg-primary-foreground text-primary font-semibold text-sm px-5 py-2.5 rounded-xl hover:opacity-90 transition-opacity">
              Publier maintenant
            </Link>
            <Link to="/explore" className="inline-flex items-center gap-2 border border-primary-foreground/30 text-primary-foreground font-medium text-sm px-5 py-2.5 rounded-xl hover:bg-primary-foreground/10 transition-colors">
              Explorer <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </motion.section>

      {/* Stories */}
      <section className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
        <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
          <div className="relative">
            <img src={currentUser.avatar} alt="Votre story" className="w-16 h-16 rounded-full bg-muted border-2 border-border" />
            <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-primary rounded-full flex items-center justify-center border-2 border-card">
              <Plus size={12} className="text-primary-foreground" />
            </div>
          </div>
          <span className="text-xs text-muted-foreground">Votre story</span>
        </div>
        {users.slice(1).map(user => (
          <div key={user.id} className="flex flex-col items-center gap-1.5 flex-shrink-0">
            <div className="p-0.5 rounded-full bg-hero-gradient">
              <img src={user.avatar} alt={user.name} className="w-[60px] h-[60px] rounded-full bg-muted border-2 border-card" />
            </div>
            <span className="text-xs text-muted-foreground truncate w-16 text-center">{user.name.split(' ')[0]}</span>
          </div>
        ))}
      </section>

      {/* Trending Tags */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <TrendingUp size={18} className="text-accent" />
            <h2 className="font-bold text-foreground">Tendances</h2>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {trendingTags.map(tag => (
            <span key={tag} className="text-xs font-medium bg-secondary text-secondary-foreground px-3 py-1.5 rounded-full cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors">
              {tag}
            </span>
          ))}
        </div>
      </section>

      {/* Feed */}
      <section>
        <h2 className="font-bold text-foreground mb-4">Fil d'actualité</h2>
        <div className="space-y-5">
          {publications.map((pub, i) => (
            <PublicationCard key={pub.id} publication={pub} index={i} />
          ))}
        </div>
      </section>
    </div>
  );
}
