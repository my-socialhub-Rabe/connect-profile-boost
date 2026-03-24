import { useState } from 'react';
import { Search, Filter } from 'lucide-react';
import { publications } from '@/data/mockData';
import PublicationCard from '@/components/PublicationCard';
import { motion } from 'framer-motion';

const filters = ['Tout', 'Articles', 'Images', 'Vidéos', 'Documents', 'Annonces'];
const filterMap: Record<string, string | undefined> = {
  Tout: undefined, Articles: 'article', Images: 'image', Vidéos: 'video', Documents: 'document', Annonces: 'annonce',
};

export default function ExplorePage() {
  const [activeFilter, setActiveFilter] = useState('Tout');
  const [search, setSearch] = useState('');

  const filtered = publications.filter(p => {
    const typeMatch = !filterMap[activeFilter] || p.type === filterMap[activeFilter];
    const searchMatch = !search || p.title.toLowerCase().includes(search.toLowerCase()) || p.content.toLowerCase().includes(search.toLowerCase());
    return typeMatch && searchMatch;
  });

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-foreground">Explorer</h1>
        <p className="text-muted-foreground text-sm">Découvrez le meilleur de SocialHub</p>
      </motion.div>

      <div className="relative">
        <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher des publications, créateurs, tags..."
          className="w-full pl-10 pr-4 py-3 bg-card border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-shadow"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {filters.map(f => (
          <button
            key={f}
            onClick={() => setActiveFilter(f)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              activeFilter === f
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-secondary-foreground hover:bg-primary/10'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <Filter size={40} className="mx-auto text-muted-foreground/40 mb-3" />
          <h3 className="font-semibold text-foreground mb-1">Aucun résultat trouvé</h3>
          <p className="text-sm text-muted-foreground">Essayez d'autres mots-clés ou filtres.</p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((pub, i) => (
            <PublicationCard key={pub.id} publication={pub} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
