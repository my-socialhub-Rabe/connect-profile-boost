import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Crown, Zap, Star, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const plans = [
  {
    id: 'free',
    name: 'Gratuit',
    price: { monthly: 0, yearly: 0 },
    icon: Zap,
    color: 'bg-muted text-muted-foreground',
    features: [
      '10 messages traduits / jour',
      'Chat privé uniquement',
      'Réunions audio 15 min',
      'Profil basique',
    ],
    cta: 'Plan actuel',
    disabled: true,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: { monthly: 9, yearly: 90 },
    icon: Star,
    color: 'bg-primary/10 text-primary',
    popular: true,
    features: [
      'Traductions illimitées',
      'Chat privé & groupe',
      'Réunions HD 1h',
      'Boost de publications',
      'Badge Pro vérifié',
      'Support prioritaire',
    ],
    cta: 'Passer à Pro',
  },
  {
    id: 'premium',
    name: 'Premium',
    price: { monthly: 19, yearly: 190 },
    icon: Crown,
    color: 'bg-accent/10 text-accent',
    features: [
      'Tout dans Pro',
      'Réunions illimitées',
      'Traduction temps réel voix',
      'Tableau de bord créateur',
      'Revenus & analytics',
      'Badge Premium exclusif',
      'Support VIP 24/7',
    ],
    cta: 'Passer à Premium',
  },
];

export default function SubscriptionPage() {
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly');
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-hero-gradient flex items-center justify-center mx-auto mb-3">
            <Crown size={24} className="text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Abonnements</h1>
          <p className="text-muted-foreground text-sm mt-1">Débloquez tout le potentiel de SocialHub</p>
        </div>

        {/* Billing Toggle */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <button
            onClick={() => setBilling('monthly')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              billing === 'monthly' ? 'bg-primary text-primary-foreground shadow-md' : 'bg-muted text-muted-foreground'
            }`}
          >
            Mensuel
          </button>
          <button
            onClick={() => setBilling('yearly')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all relative ${
              billing === 'yearly' ? 'bg-primary text-primary-foreground shadow-md' : 'bg-muted text-muted-foreground'
            }`}
          >
            Annuel
            <span className="absolute -top-2 -right-2 bg-accent text-accent-foreground text-[10px] font-bold px-1.5 py-0.5 rounded-full">
              -17%
            </span>
          </button>
        </div>
      </motion.div>

      <div className="space-y-4">
        {plans.map((plan, i) => (
          <motion.div
            key={plan.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`relative bg-card border rounded-2xl p-5 shadow-card ${
              plan.popular ? 'border-primary ring-1 ring-primary/20' : 'border-border'
            }`}
          >
            {plan.popular && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full">
                Populaire
              </span>
            )}

            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl ${plan.color} flex items-center justify-center`}>
                  <plan.icon size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">{plan.name}</h3>
                  <p className="text-2xl font-bold text-foreground">
                    {plan.price[billing] === 0 ? 'Gratuit' : (
                      <>
                        {plan.price[billing]}€
                        <span className="text-sm font-normal text-muted-foreground">/{billing === 'monthly' ? 'mois' : 'an'}</span>
                      </>
                    )}
                  </p>
                </div>
              </div>
            </div>

            <ul className="space-y-2 mb-4">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-foreground">
                  <Check size={16} className="text-primary shrink-0" />
                  {f}
                </li>
              ))}
            </ul>

            <button
              disabled={plan.disabled}
              onClick={() => !plan.disabled && navigate(`/payment?plan=${plan.id}&billing=${billing}`)}
              className={`w-full py-3 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                plan.disabled
                  ? 'bg-muted text-muted-foreground cursor-not-allowed'
                  : plan.popular
                    ? 'bg-primary text-primary-foreground shadow-md hover:opacity-90'
                    : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              }`}
            >
              {plan.cta}
              {!plan.disabled && <ArrowRight size={16} />}
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
