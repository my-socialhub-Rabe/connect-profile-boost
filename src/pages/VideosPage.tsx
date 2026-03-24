import { useState } from 'react';
import { Play, TrendingUp, Clock, Star } from 'lucide-react';
import { publications } from '@/data/mockData';
import PublicationCard from '@/components/PublicationCard';
import { motion } from 'framer-motion';

const tabs = [
  { id: 'trending', label: 'Tendances', icon: TrendingUp },
  { id: 'recent', label: 'Récents', icon: Clock },
  { id: 'popular', label: 'Populaires', icon: Star },
];

export default function VideosPage() {
  const [activeTab, setActiveTab] = useState('trending');
  const videos = publications.filter(p => p.type === 'video');

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
            <Play size={20} className="text-accent" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Vidéos</h1>
            <p className="text-muted-foreground text-sm">Regardez les dernières vidéos de la communauté</p>
          </div>
        </div>
      </motion.div>

      <div className="inline-flex bg-secondary rounded-xl p-1 gap-1">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <tab.icon size={14} />
            {tab.label}
          </button>
        ))}
      </div>

      {videos.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-2xl border border-border">
          <Play size={40} className="mx-auto text-muted-foreground/30 mb-3" />
          <h3 className="font-semibold text-foreground mb-1">Aucune vidéo</h3>
          <p className="text-sm text-muted-foreground">Les vidéos apparaîtront ici.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {videos.map((pub, i) => (
            <PublicationCard key={pub.id} publication={pub} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
