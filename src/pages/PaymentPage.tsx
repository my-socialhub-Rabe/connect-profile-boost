import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, CreditCard, Smartphone, CheckCircle2, XCircle, Clock, Shield, Lock } from 'lucide-react';

type PaymentMethod = 'mvola' | 'orange' | 'airtel' | 'card';
type PaymentStatus = 'idle' | 'pending' | 'success' | 'failed';

const methods: { id: PaymentMethod; name: string; icon: string; color: string; instructions: string }[] = [
  {
    id: 'mvola',
    name: 'MVola',
    icon: '🟢',
    color: 'border-green-400 bg-green-50 dark:bg-green-950/20',
    instructions: 'Composez *111# → Paiement marchand → Entrez le code 12345 → Confirmez avec votre PIN.',
  },
  {
    id: 'orange',
    name: 'Orange Money',
    icon: '🟠',
    color: 'border-orange-400 bg-orange-50 dark:bg-orange-950/20',
    instructions: 'Composez #144# → Payer facture → Entrez le code 67890 → Confirmez avec votre PIN.',
  },
  {
    id: 'airtel',
    name: 'Airtel Money',
    icon: '🔴',
    color: 'border-red-400 bg-red-50 dark:bg-red-950/20',
    instructions: 'Composez *121# → Paiement → Entrez le code 54321 → Confirmez avec votre PIN.',
  },
  {
    id: 'card',
    name: 'Carte bancaire',
    icon: '💳',
    color: 'border-primary/40 bg-primary/5',
    instructions: 'Entrez les informations de votre carte pour procéder au paiement sécurisé.',
  },
];

const planNames: Record<string, string> = { pro: 'Pro', premium: 'Premium' };

export default function PaymentPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const plan = params.get('plan') || 'pro';
  const billing = params.get('billing') || 'monthly';
  const amount = params.get('amount');

  const [selected, setSelected] = useState<PaymentMethod | null>(null);
  const [status, setStatus] = useState<PaymentStatus>('idle');
  const [phone, setPhone] = useState('');

  const displayAmount = amount || (plan === 'premium' ? (billing === 'yearly' ? '190' : '19') : (billing === 'yearly' ? '90' : '9'));
  const label = amount ? 'Boost publication' : `Abonnement ${planNames[plan] || plan}`;

  const handlePay = () => {
    setStatus('pending');
    // Simulate payment processing
    setTimeout(() => {
      setStatus(Math.random() > 0.2 ? 'success' : 'failed');
    }, 3000);
  };

  if (status === 'success') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 15 }}>
          <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-4 mx-auto">
            <CheckCircle2 size={40} className="text-green-500" />
          </div>
        </motion.div>
        <h2 className="text-xl font-bold text-foreground mb-2">Paiement réussi !</h2>
        <p className="text-muted-foreground text-sm mb-6">Votre {label.toLowerCase()} est maintenant actif.</p>
        <button onClick={() => navigate('/')} className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity">
          Retour à l'accueil
        </button>
      </div>
    );
  }

  if (status === 'failed') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 15 }}>
          <div className="w-20 h-20 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mb-4 mx-auto">
            <XCircle size={40} className="text-destructive" />
          </div>
        </motion.div>
        <h2 className="text-xl font-bold text-foreground mb-2">Paiement échoué</h2>
        <p className="text-muted-foreground text-sm mb-6">Une erreur est survenue. Veuillez réessayer.</p>
        <div className="flex gap-3">
          <button onClick={() => setStatus('idle')} className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-semibold text-sm hover:opacity-90">
            Réessayer
          </button>
          <button onClick={() => navigate(-1)} className="bg-muted text-muted-foreground px-6 py-3 rounded-xl font-semibold text-sm hover:bg-muted/80">
            Annuler
          </button>
        </div>
      </div>
    );
  }

  if (status === 'pending') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}>
          <div className="w-16 h-16 rounded-full border-4 border-primary/20 border-t-primary" />
        </motion.div>
        <h2 className="text-xl font-bold text-foreground mt-6 mb-2">Traitement en cours…</h2>
        <p className="text-muted-foreground text-sm flex items-center gap-2">
          <Clock size={14} /> En attente de confirmation
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-muted-foreground text-sm mb-4 hover:text-foreground transition-colors">
          <ArrowLeft size={16} /> Retour
        </button>

        {/* Amount Summary */}
        <div className="bg-card border border-border rounded-2xl p-5 shadow-card text-center mb-5">
          <p className="text-sm text-muted-foreground mb-1">{label}</p>
          <p className="text-3xl font-bold text-foreground">{displayAmount}€</p>
          {!amount && <p className="text-xs text-muted-foreground mt-1">{billing === 'yearly' ? 'par an' : 'par mois'}</p>}
          <div className="flex items-center justify-center gap-1.5 mt-3 text-xs text-muted-foreground">
            <Shield size={12} /> Paiement sécurisé
          </div>
        </div>
      </motion.div>

      {/* Payment Methods */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">Mode de paiement</h3>
        {methods.map((m, i) => (
          <motion.button
            key={m.id}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => setSelected(m.id)}
            className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-left ${
              selected === m.id ? m.color : 'border-border bg-card hover:border-muted-foreground/30'
            }`}
          >
            <span className="text-xl">{m.icon}</span>
            <span className="font-medium text-foreground flex-1">{m.name}</span>
            {selected === m.id && (
              <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                <Check size={12} className="text-primary-foreground" />
              </div>
            )}
          </motion.button>
        ))}
      </div>

      {/* Instructions & Input */}
      <AnimatePresence mode="wait">
        {selected && (
          <motion.div
            key={selected}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-4"
          >
            <div className="bg-muted/50 rounded-xl p-4 border border-border">
              <p className="text-sm text-foreground font-medium mb-1">Instructions</p>
              <p className="text-sm text-muted-foreground">{methods.find(m => m.id === selected)?.instructions}</p>
            </div>

            {selected !== 'card' ? (
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">Numéro de téléphone</label>
                <div className="relative">
                  <Smartphone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+261 34 00 000 00"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-foreground mb-1.5 block">Numéro de carte</label>
                  <div className="relative">
                    <CreditCard size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="text"
                      placeholder="4242 4242 4242 4242"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-1.5 block">Expiration</label>
                    <input
                      type="text"
                      placeholder="MM/AA"
                      className="w-full px-4 py-3 rounded-xl border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground mb-1.5 block">CVC</label>
                    <input
                      type="text"
                      placeholder="123"
                      className="w-full px-4 py-3 rounded-xl border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </div>
                </div>
              </div>
            )}

            <button
              onClick={handlePay}
              className="w-full py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-md hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
            >
              <Lock size={14} />
              Payer {displayAmount}€
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Check({ size, className }: { size: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
