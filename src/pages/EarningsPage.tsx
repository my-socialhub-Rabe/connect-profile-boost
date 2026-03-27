import { motion } from 'framer-motion';
import { DollarSign, TrendingUp, Eye, Users, ArrowLeft, Download } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const stats = [
  { label: 'Revenus ce mois', value: '142€', icon: DollarSign, color: 'bg-green-100 dark:bg-green-900/30 text-green-600' },
  { label: 'Vues totales', value: '34.2k', icon: Eye, color: 'bg-primary/10 text-primary' },
  { label: 'Abonnés payants', value: '28', icon: Users, color: 'bg-accent/10 text-accent' },
  { label: 'Croissance', value: '+18%', icon: TrendingUp, color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600' },
];

const transactions = [
  { id: 1, type: 'Abonnement Pro', user: 'Marie L.', amount: '+9€', date: '27 mars', status: 'completed' },
  { id: 2, type: 'Boost publication', user: 'Jean K.', amount: '+5€', date: '26 mars', status: 'completed' },
  { id: 3, type: 'Abonnement Premium', user: 'Aina R.', amount: '+19€', date: '25 mars', status: 'completed' },
  { id: 4, type: 'Don', user: 'Faly M.', amount: '+3€', date: '24 mars', status: 'pending' },
  { id: 5, type: 'Retrait', user: 'Vous', amount: '-100€', date: '20 mars', status: 'completed' },
];

const monthlyData = [
  { month: 'Oct', amount: 45 },
  { month: 'Nov', amount: 78 },
  { month: 'Déc', amount: 92 },
  { month: 'Jan', amount: 110 },
  { month: 'Fév', amount: 125 },
  { month: 'Mars', amount: 142 },
];

export default function EarningsPage() {
  const navigate = useNavigate();
  const maxAmount = Math.max(...monthlyData.map(d => d.amount));

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-muted-foreground text-sm mb-4 hover:text-foreground transition-colors">
          <ArrowLeft size={16} /> Retour
        </button>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Revenus</h1>
            <p className="text-muted-foreground text-sm">Tableau de bord créateur</p>
          </div>
          <button className="flex items-center gap-2 bg-secondary text-secondary-foreground px-4 py-2 rounded-xl text-sm font-medium hover:bg-secondary/80 transition-colors">
            <Download size={14} />
            Exporter
          </button>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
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

      {/* Simple Bar Chart */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-card border border-border rounded-2xl p-5 shadow-card"
      >
        <h3 className="text-sm font-semibold text-foreground mb-4">Revenus mensuels</h3>
        <div className="flex items-end gap-2 h-32">
          {monthlyData.map((d, i) => (
            <div key={d.month} className="flex-1 flex flex-col items-center gap-1">
              <span className="text-[10px] font-medium text-foreground">{d.amount}€</span>
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${(d.amount / maxAmount) * 100}%` }}
                transition={{ delay: 0.3 + i * 0.05, duration: 0.5 }}
                className="w-full rounded-t-lg bg-primary/80 min-h-[4px]"
              />
              <span className="text-[10px] text-muted-foreground">{d.month}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Transactions */}
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-3">Transactions récentes</h3>
        <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-card divide-y divide-border">
          {transactions.map((tx) => (
            <div key={tx.id} className="flex items-center gap-3 px-4 py-3">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm ${
                tx.amount.startsWith('+') ? 'bg-green-100 dark:bg-green-900/30 text-green-600' : 'bg-red-100 dark:bg-red-900/30 text-red-500'
              }`}>
                {tx.amount.startsWith('+') ? '↓' : '↑'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{tx.type}</p>
                <p className="text-xs text-muted-foreground">{tx.user} · {tx.date}</p>
              </div>
              <div className="text-right">
                <p className={`text-sm font-bold ${tx.amount.startsWith('+') ? 'text-green-600' : 'text-destructive'}`}>
                  {tx.amount}
                </p>
                {tx.status === 'pending' && (
                  <span className="text-[10px] text-warning font-medium">En attente</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Withdraw Button */}
      <button className="w-full py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-md hover:opacity-90 transition-opacity">
        Retirer les fonds
      </button>
    </div>
  );
}
