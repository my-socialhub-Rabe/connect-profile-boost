import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Rocket, Users, Clock, TrendingUp, ArrowLeft } from 'lucide-react';

const boostOptions = [
  { id: 'basic', label: '24 heures', reach: '~500 personnes', price: 2, icon: Clock },
  { id: 'standard', label: '3 jours', reach: '~2 000 personnes', price: 5, icon: Users, popular: true },
  { id: 'premium', label: '7 jours', reach: '~5 000 personnes', price: 10, icon: TrendingUp },
];

export default function BoostPage() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState('standard');

  const handleBoost = () => {
    const option = boostOptions.find(o => o.id === selected);
    navigate(`/payment?amount=${option?.price}&plan=boost&billing=once`);
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-muted-foreground text-sm mb-4 hover:text-foreground transition-colors">
          <ArrowLeft size={16} /> Retour
        </button>

        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto mb-3">
            <Rocket size={24} className="text-accent" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Booster une publication</h1>
          <p className="text-muted-foreground text-sm mt-1">Touchez plus de personnes et augmentez votre visibilité</p>
        </div>
      </motion.div>

      {/* Preview Card */}
      <div className="bg-card border border-border rounded-2xl p-4 shadow-card">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-muted" />
          <div>
            <p className="text-sm font-semibold text-foreground">Votre publication</p>
            <p className="text-xs text-muted-foreground">Sélectionnez depuis vos publications</p>
          </div>
        </div>
        <div className="h-20 rounded-xl bg-muted/50 flex items-center justify-center text-muted-foreground text-sm">
          Aperçu de la publication
        </div>
      </div>

      {/* Boost Options */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">Durée du boost</h3>
        {boostOptions.map((opt, i) => (
          <motion.button
            key={opt.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => setSelected(opt.id)}
            className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left relative ${
              selected === opt.id
                ? 'border-primary bg-primary/5'
                : 'border-border bg-card hover:border-muted-foreground/30'
            }`}
          >
            {opt.popular && (
              <span className="absolute -top-2.5 right-3 bg-accent text-accent-foreground text-[10px] font-bold px-2 py-0.5 rounded-full">
                Recommandé
              </span>
            )}
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              selected === opt.id ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
            }`}>
              <opt.icon size={20} />
            </div>
            <div className="flex-1">
              <p className="font-medium text-foreground">{opt.label}</p>
              <p className="text-xs text-muted-foreground">{opt.reach}</p>
            </div>
            <p className="font-bold text-foreground">{opt.price}€</p>
          </motion.button>
        ))}
      </div>

      <button
        onClick={handleBoost}
        className="w-full py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-md hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
      >
        <Rocket size={16} />
        Booster pour {boostOptions.find(o => o.id === selected)?.price}€
      </button>
    </div>
  );
}
