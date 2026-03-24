import { currentUser, publications } from '@/data/mockData';
import { MapPin, Calendar, LinkIcon, Settings, Camera } from 'lucide-react';
import { motion } from 'framer-motion';
import PublicationCard from '@/components/PublicationCard';

export default function ProfilePage() {
  const userPubs = publications.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Cover + Avatar */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative">
        <div className="h-40 md:h-52 bg-hero-gradient rounded-2xl overflow-hidden relative">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_70%,rgba(255,255,255,0.1),transparent_50%)]" />
          <button className="absolute top-3 right-3 p-2 rounded-lg bg-primary-foreground/10 backdrop-blur-sm text-primary-foreground hover:bg-primary-foreground/20 transition-colors">
            <Camera size={16} />
          </button>
        </div>
        <div className="relative -mt-14 ml-6 flex items-end gap-4">
          <div className="relative">
            <img src={currentUser.avatar} alt={currentUser.name} className="w-28 h-28 rounded-2xl border-4 border-card bg-muted shadow-elevated" />
            <button className="absolute bottom-1 right-1 p-1.5 rounded-lg bg-primary text-primary-foreground shadow-md">
              <Camera size={12} />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Info */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="space-y-3">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">{currentUser.name}</h1>
            <p className="text-muted-foreground text-sm">@{currentUser.username}</p>
          </div>
          <button className="flex items-center gap-2 border border-border px-4 py-2 rounded-xl text-sm font-medium text-foreground hover:bg-muted transition-colors">
            <Settings size={16} />
            Modifier
          </button>
        </div>

        <p className="text-sm text-foreground">{currentUser.bio}</p>

        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><MapPin size={14} /> Paris, France</span>
          <span className="flex items-center gap-1"><Calendar size={14} /> Membre depuis mars 2024</span>
          <span className="flex items-center gap-1"><LinkIcon size={14} /> socialhub.app/sophie</span>
        </div>

        <div className="flex gap-6 pt-1">
          <div><span className="font-bold text-foreground">{currentUser.publications}</span> <span className="text-sm text-muted-foreground">publications</span></div>
          <div><span className="font-bold text-foreground">{currentUser.followers.toLocaleString()}</span> <span className="text-sm text-muted-foreground">abonnés</span></div>
          <div><span className="font-bold text-foreground">{currentUser.following}</span> <span className="text-sm text-muted-foreground">abonnements</span></div>
        </div>
      </motion.div>

      {/* Publications */}
      <div>
        <h2 className="font-bold text-foreground mb-4">Publications récentes</h2>
        <div className="space-y-5">
          {userPubs.map((pub, i) => (
            <PublicationCard key={pub.id} publication={pub} index={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
