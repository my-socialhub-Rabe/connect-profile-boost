import { FileText, Heart, Eye, Plus } from 'lucide-react';
import { publications, currentUser } from '@/data/mockData';
import PublicationCard from '@/components/PublicationCard';
import { motion } from 'framer-motion';

const stats = [
  { label: 'Total Publications', value: 48, icon: FileText, color: 'bg-primary/10 text-primary' },
  { label: 'J\'aime reçus', value: '1.2k', icon: Heart, color: 'bg-accent/10 text-accent' },
  { label: 'Vues totales', value: '34k', icon: Eye, color: 'bg-success/10 text-success' },
];

export default function PublicationsPage() {
  const myPubs = publications.filter(p => p.author.id === currentUser.id);
  // Show some pubs as "my" content for demo
  const demoPubs = publications.slice(0, 3);

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <FileText size={20} className="text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Mes Publications</h1>
            <p className="text-muted-foreground text-sm">Gérez vos contenus et suivez vos statistiques</p>
          </div>
        </div>
        <button className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">
          <Plus size={16} />
          Créer une nouvelle
        </button>
      </motion.div>

      <div className="grid grid-cols-3 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-card border border-border rounded-xl p-4 shadow-card"
          >
            <div className={`w-9 h-9 rounded-lg ${stat.color} flex items-center justify-center mb-2`}>
              <stat.icon size={18} />
            </div>
            <p className="text-xs text-muted-foreground">{stat.label}</p>
            <p className="text-xl font-bold text-foreground">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="space-y-5">
        {demoPubs.map((pub, i) => (
          <PublicationCard key={pub.id} publication={pub} index={i} />
        ))}
      </div>
    </div>
  );
}
