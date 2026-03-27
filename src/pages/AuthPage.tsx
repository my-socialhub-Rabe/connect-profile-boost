import { useState, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Link, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, User, ArrowRight, Loader2, Globe, Phone, Languages, Video, MessageCircle, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { SUPPORTED_LANGUAGES } from '@/lib/translation';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable/index';

type View = 'login' | 'signup' | 'verify-phone' | 'email-sent';

export default function AuthPage() {
  const [view, setView] = useState<View>('login');
  const [method, setMethod] = useState<'email' | 'phone'>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [prefLang, setPrefLang] = useState('fr');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<string | null>(null);

  // Signup extra fields
  const [dobDay, setDobDay] = useState('');
  const [dobMonth, setDobMonth] = useState('');
  const [dobYear, setDobYear] = useState('');
  const [gender, setGender] = useState('');

  const { user, signIn, signUp } = useAuth();
  const { toast } = useToast();

  const normalizePhone = (value: string) => {
    let v = value.trim().replace(/\s+/g, '');
    if (v.startsWith('0')) v = '+261' + v.substring(1);
    if (!v.startsWith('+')) v = '+' + v;
    return v;
  };

  const dobString = useMemo(() => {
    if (dobYear && dobMonth && dobDay) {
      return `${dobYear}-${dobMonth.padStart(2, '0')}-${dobDay.padStart(2, '0')}`;
    }
    return '';
  }, [dobDay, dobMonth, dobYear]);

  // Redirect if already authenticated
  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleOAuth = async (provider: 'google' | 'apple') => {
    setOauthLoading(provider);
    try {
      const { error } = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: window.location.origin,
      });
      if (error) throw error;
    } catch (err: any) {
      toast({ title: 'Erreur', description: err.message || `Connexion ${provider} échouée`, variant: 'destructive' });
    } finally {
      setOauthLoading(null);
    }
  };

  const normalizePhone = (value: string) => {
    let v = value.trim().replace(/\s+/g, '');
    if (v.startsWith('0')) v = '+261' + v.substring(1);
    if (!v.startsWith('+')) v = '+' + v;
    return v;
  };

  const dobString = useMemo(() => {
    if (dobYear && dobMonth && dobDay) {
      return `${dobYear}-${dobMonth.padStart(2, '0')}-${dobDay.padStart(2, '0')}`;
    }
    return '';
  }, [dobDay, dobMonth, dobYear]);

  const days = Array.from({ length: 31 }, (_, i) => i + 1);
  const months = [
    { value: '1', label: 'Jan' }, { value: '2', label: 'Fév' }, { value: '3', label: 'Mar' },
    { value: '4', label: 'Avr' }, { value: '5', label: 'Mai' }, { value: '6', label: 'Juin' },
    { value: '7', label: 'Juil' }, { value: '8', label: 'Août' }, { value: '9', label: 'Sep' },
    { value: '10', label: 'Oct' }, { value: '11', label: 'Nov' }, { value: '12', label: 'Déc' },
  ];
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 100 }, (_, i) => currentYear - i);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const identifier = method === 'phone' ? normalizePhone(phone) : email;
      const { error } = await signIn(identifier, password);
      if (error) throw error;
    } catch (err: any) {
      toast({ title: 'Erreur', description: err.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (method === 'phone') {
        const formattedPhone = normalizePhone(phone);
        const { error } = await supabase.auth.signInWithOtp({ phone: formattedPhone });
        if (error) throw error;
        setView('verify-phone');
        toast({ title: 'Code envoyé', description: 'Vérifiez vos SMS.' });
      } else {
        const { error } = await signUp(email, password, fullName, {
          preferred_language: prefLang,
          date_of_birth: dobString || undefined,
          gender: gender || undefined,
        });
        if (error) throw error;
        setView('email-sent');
      }
    } catch (err: any) {
      toast({ title: 'Erreur', description: err.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setLoading(true);
    try {
      const formattedPhone = normalizePhone(phone);
      const { error } = await supabase.auth.verifyOtp({ phone: formattedPhone, token: otp, type: 'sms' });
      if (error) throw error;
      toast({ title: 'Connexion réussie !' });
    } catch (err: any) {
      toast({ title: 'Erreur', description: err.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full pl-11 pr-4 py-3.5 bg-muted/50 border border-border rounded-xl text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all";
  const selectClass = "flex-1 py-3 px-2 bg-muted/50 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 appearance-none cursor-pointer";

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-primary/5 via-background to-background p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto mb-4 shadow-lg">
            <span className="text-primary-foreground font-bold text-3xl">S</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">SocialHub</h1>
          <p className="text-muted-foreground text-sm mt-2 leading-relaxed">
            Parlez chacun dans votre langue.<br />La plateforme traduit pour tous.
          </p>
        </div>

        <AnimatePresence mode="wait">
          {/* ─── LOGIN VIEW ─── */}
          {view === 'login' && (
            <motion.div key="login" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }}>
              <div className="bg-card border border-border rounded-2xl p-6 shadow-xl">
                <form onSubmit={handleLogin} className="space-y-3">
                  {/* Method toggle */}
                  <div className="flex gap-2 mb-2">
                    {([{ key: 'email' as const, icon: Mail, label: 'Email' }, { key: 'phone' as const, icon: Phone, label: 'Téléphone' }]).map(({ key, icon: Icon, label }) => (
                      <button key={key} type="button" onClick={() => setMethod(key)}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all ${method === key ? 'bg-primary/10 text-primary border border-primary/30' : 'text-muted-foreground border border-transparent hover:bg-muted'}`}>
                        <Icon size={13} /> {label}
                      </button>
                    ))}
                  </div>

                  {method === 'email' ? (
                    <div className="relative">
                      <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Adresse email" required className={inputClass} />
                    </div>
                  ) : (
                    <div className="relative">
                      <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+261 34 00 000 00" required className={inputClass} />
                    </div>
                  )}

                  <div className="relative">
                    <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Mot de passe" required minLength={6} className={inputClass} />
                  </div>

                  <button type="submit" disabled={loading}
                    className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground py-3.5 rounded-xl font-bold text-base hover:opacity-90 transition-opacity disabled:opacity-50">
                    {loading ? <Loader2 size={18} className="animate-spin" /> : null}
                    Se connecter
                  </button>
                </form>

                <Link to="/forgot-password" className="w-full block text-center text-xs text-primary hover:underline mt-3 py-1">
                  Mot de passe oublié ?
                </Link>

                <div className="flex items-center gap-3 my-4">
                  <div className="flex-1 h-px bg-border" />
                  <span className="text-xs text-muted-foreground">ou</span>
                  <div className="flex-1 h-px bg-border" />
                </div>

                <button onClick={() => setView('signup')}
                  className="w-full py-3.5 rounded-xl font-bold text-base bg-green-600 hover:bg-green-700 text-white transition-colors">
                  Créer un compte
                </button>
              </div>

              {/* Features */}
              <div className="flex justify-center gap-4 mt-6">
                {[
                  { icon: Languages, label: 'Traduction auto' },
                  { icon: Video, label: 'Réunion directe' },
                  { icon: MessageCircle, label: 'Chat multilingue' },
                ].map(f => (
                  <div key={f.label} className="flex items-center gap-1 text-muted-foreground text-[10px]">
                    <f.icon size={11} /> {f.label}
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* ─── SIGNUP VIEW ─── */}
          {view === 'signup' && (
            <motion.div key="signup" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }}>
              <div className="bg-card border border-border rounded-2xl p-6 shadow-xl">
                <h2 className="text-xl font-bold text-foreground text-center mb-1">Créer un compte</h2>
                <p className="text-xs text-muted-foreground text-center mb-5">C'est rapide et facile.</p>

                <form onSubmit={handleSignup} className="space-y-3">
                  {/* Full name */}
                  <div className="relative">
                    <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Nom complet" required className={inputClass} />
                  </div>

                  {/* Email/Phone toggle */}
                  <div className="flex gap-2">
                    {([{ key: 'email' as const, icon: Mail, label: 'Email' }, { key: 'phone' as const, icon: Phone, label: 'Téléphone' }]).map(({ key, icon: Icon, label }) => (
                      <button key={key} type="button" onClick={() => setMethod(key)}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all ${method === key ? 'bg-primary/10 text-primary border border-primary/30' : 'text-muted-foreground border border-transparent hover:bg-muted'}`}>
                        <Icon size={13} /> {label}
                      </button>
                    ))}
                  </div>

                  {method === 'email' ? (
                    <div className="relative">
                      <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Adresse email" required className={inputClass} />
                    </div>
                  ) : (
                    <div className="relative">
                      <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+261 34 00 000 00" required className={inputClass} />
                    </div>
                  )}

                  {/* Password */}
                  <div className="relative">
                    <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Nouveau mot de passe" required minLength={6} className={inputClass} />
                  </div>

                  {/* Date of birth */}
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Date de naissance</label>
                    <div className="flex gap-2">
                      <select value={dobDay} onChange={e => setDobDay(e.target.value)} className={selectClass}>
                        <option value="">Jour</option>
                        {days.map(d => <option key={d} value={String(d)}>{d}</option>)}
                      </select>
                      <select value={dobMonth} onChange={e => setDobMonth(e.target.value)} className={selectClass}>
                        <option value="">Mois</option>
                        {months.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                      </select>
                      <select value={dobYear} onChange={e => setDobYear(e.target.value)} className={selectClass}>
                        <option value="">Année</option>
                        {years.map(y => <option key={y} value={String(y)}>{y}</option>)}
                      </select>
                    </div>
                  </div>

                  {/* Gender */}
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Genre</label>
                    <div className="flex gap-2">
                      {[{ value: 'female', label: 'Femme' }, { value: 'male', label: 'Homme' }, { value: 'custom', label: 'Personnalisé' }].map(g => (
                        <button key={g.value} type="button" onClick={() => setGender(g.value)}
                          className={`flex-1 py-2.5 rounded-xl text-sm font-medium border transition-all ${gender === g.value ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'}`}>
                          {g.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Language */}
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 flex items-center gap-1">
                      <Globe size={11} /> Langue préférée
                    </label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {SUPPORTED_LANGUAGES.slice(0, 8).map(lang => (
                        <button key={lang.code} type="button" onClick={() => setPrefLang(lang.code)}
                          className={`px-2 py-2 rounded-lg text-xs font-medium transition-all ${prefLang === lang.code ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-primary/10'}`}>
                          {lang.flag} {lang.code.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button type="submit" disabled={loading}
                    className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white py-3.5 rounded-xl font-bold text-base transition-colors disabled:opacity-50 mt-1">
                    {loading ? <Loader2 size={18} className="animate-spin" /> : null}
                    S'inscrire
                  </button>
                </form>

                <button onClick={() => setView('login')} className="w-full text-sm text-primary hover:underline mt-4 font-semibold">
                  Vous avez déjà un compte ?
                </button>
              </div>
            </motion.div>
          )}

          {/* ─── VERIFY PHONE OTP ─── */}
          {view === 'verify-phone' && (
            <motion.div key="verify" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }}>
              <div className="bg-card border border-border rounded-2xl p-6 shadow-xl text-center">
                <Phone size={40} className="mx-auto text-primary mb-4" />
                <h2 className="text-xl font-bold text-foreground mb-2">Vérification SMS</h2>
                <p className="text-sm text-muted-foreground mb-6">
                  Entrez le code à 6 chiffres envoyé au <span className="font-semibold text-foreground">{phone}</span>
                </p>
                <input type="text" value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000" maxLength={6}
                  className="w-full text-center text-2xl tracking-[0.5em] font-bold py-4 bg-muted/50 border border-border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 mb-4" />
                <button onClick={handleVerifyOtp} disabled={loading || otp.length < 6}
                  className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground py-3.5 rounded-xl font-bold text-base hover:opacity-90 transition-opacity disabled:opacity-50">
                  {loading ? <Loader2 size={18} className="animate-spin" /> : <ArrowRight size={18} />}
                  Vérifier
                </button>
                <button onClick={() => { setView('signup'); setOtp(''); }} className="text-xs text-muted-foreground hover:text-foreground mt-3 inline-block">
                  ← Retour
                </button>
              </div>
            </motion.div>
          )}

          {/* ─── EMAIL SENT CONFIRMATION ─── */}
          {view === 'email-sent' && (
            <motion.div key="email-sent" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }}>
              <div className="bg-card border border-border rounded-2xl p-8 shadow-xl text-center">
                <CheckCircle size={48} className="mx-auto text-green-500 mb-4" />
                <h2 className="text-xl font-bold text-foreground mb-2">Vérifiez votre email</h2>
                <p className="text-sm text-muted-foreground mb-6">
                  Un lien de confirmation a été envoyé à<br />
                  <span className="font-semibold text-foreground">{email}</span>
                </p>
                <button onClick={() => setView('login')}
                  className="w-full py-3.5 rounded-xl font-bold text-base bg-primary text-primary-foreground hover:opacity-90 transition-opacity">
                  Retour à la connexion
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
