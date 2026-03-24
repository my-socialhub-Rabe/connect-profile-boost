import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { SUPPORTED_LANGUAGES, getLanguageName, getLanguageFlag } from '@/lib/translation';
import { motion } from 'framer-motion';
import { Calendar, Globe, Settings, LogOut, Check, Video, X, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'react-router-dom';
import UserAvatar from '@/components/UserAvatar';
import StatusDot from '@/components/StatusDot';

export default function ProfilePage() {
  const { user, signOut } = useAuth();
  const { profile, loading: profileLoading } = useProfile(user?.id);
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ full_name: '', bio: '', preferred_language: 'fr', secondary_languages: [] as string[] });

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        bio: profile.bio || '',
        preferred_language: profile.preferred_language || 'fr',
        secondary_languages: profile.secondary_languages || [],
      });
    }
  }, [profile]);

  const saveProfile = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from('profiles').update({
      full_name: form.full_name,
      bio: form.bio,
      preferred_language: form.preferred_language,
      secondary_languages: form.secondary_languages,
    }).eq('user_id', user.id);

    if (error) {
      toast({ title: 'Erreur', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: '✅ Profil mis à jour !' });
      setEditing(false);
    }
    setSaving(false);
  };

  const toggleSecondaryLang = (code: string) => {
    setForm(prev => ({
      ...prev,
      secondary_languages: prev.secondary_languages.includes(code)
        ? prev.secondary_languages.filter(l => l !== code)
        : [...prev.secondary_languages, code],
    }));
  };

  if (profileLoading || !profile) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={24} className="animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Cover + Avatar */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative">
        <div className="h-36 md:h-48 bg-hero-gradient rounded-2xl overflow-hidden relative">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_70%,rgba(255,255,255,0.12),transparent_50%)]" />
        </div>
        <div className="relative -mt-12 ml-5 flex items-end gap-4">
          <div className="relative">
            <UserAvatar src={profile.avatar_url} userId={profile.user_id} size="xl" className="border-4 border-card shadow-elevated" />
            <StatusDot status={profile.online_status} size="lg" className="absolute bottom-1 right-1" />
          </div>
        </div>
      </motion.div>

      {/* Info & Actions */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-foreground">{profile.full_name}</h1>
            <p className="text-muted-foreground text-sm">@{profile.username || user?.email?.split('@')[0]}</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Link to="/meeting/new"
              className="flex items-center gap-1.5 border border-border px-3 py-2 rounded-xl text-sm font-medium text-foreground hover:bg-muted transition-colors">
              <Video size={14} /> Réunion
            </Link>
            {editing ? (
              <>
                <button onClick={saveProfile} disabled={saving}
                  className="flex items-center gap-1.5 bg-primary text-primary-foreground px-4 py-2 rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50">
                  {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />} Sauvegarder
                </button>
                <button onClick={() => setEditing(false)}
                  className="p-2 rounded-xl border border-border text-muted-foreground hover:bg-muted transition-colors">
                  <X size={16} />
                </button>
              </>
            ) : (
              <button onClick={() => setEditing(true)}
                className="flex items-center gap-1.5 border border-border px-4 py-2 rounded-xl text-sm font-medium text-foreground hover:bg-muted transition-colors">
                <Settings size={14} /> Modifier
              </button>
            )}
            <button onClick={signOut}
              className="p-2 rounded-xl border border-border text-destructive hover:bg-destructive/5 transition-colors">
              <LogOut size={16} />
            </button>
          </div>
        </div>

        {editing ? (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="space-y-5 bg-card border border-border rounded-2xl p-5 shadow-card">

            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Nom complet</label>
              <input value={form.full_name} onChange={e => setForm(prev => ({ ...prev, full_name: e.target.value }))}
                className="w-full px-4 py-3 bg-background border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Bio</label>
              <textarea value={form.bio} onChange={e => setForm(prev => ({ ...prev, bio: e.target.value }))} rows={3}
                className="w-full px-4 py-3 bg-background border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
            </div>

            {/* Language Settings Section */}
            <div className="border-t border-border pt-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Globe size={16} className="text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground text-sm">Paramètres de langue</h3>
                  <p className="text-xs text-muted-foreground">Les messages reçus seront traduits vers votre langue préférée</p>
                </div>
              </div>

              <div className="mb-5">
                <label className="text-xs font-semibold text-muted-foreground mb-2 block">🎯 Langue préférée</label>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {SUPPORTED_LANGUAGES.map(lang => (
                    <button key={lang.code} onClick={() => setForm(prev => ({ ...prev, preferred_language: lang.code }))}
                      className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                        form.preferred_language === lang.code
                          ? 'bg-primary text-primary-foreground shadow-md'
                          : 'bg-secondary text-secondary-foreground hover:bg-primary/10'
                      }`}>
                      <span>{lang.flag}</span> {lang.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground mb-2 block">📚 Langues secondaires (pas de traduction pour ces langues)</label>
                <div className="flex flex-wrap gap-2">
                  {SUPPORTED_LANGUAGES.filter(l => l.code !== form.preferred_language).map(lang => (
                    <button key={lang.code} onClick={() => toggleSecondaryLang(lang.code)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                        form.secondary_languages.includes(lang.code)
                          ? 'bg-info/15 text-info border border-info/30'
                          : 'bg-secondary text-secondary-foreground hover:bg-primary/10'
                      }`}>
                      {form.secondary_languages.includes(lang.code) && <Check size={10} />}
                      {lang.flag} {lang.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-foreground">{profile.bio || 'Aucune bio ajoutée'}</p>

            <div className="flex flex-wrap items-center gap-3">
              <span className="flex items-center gap-1.5 text-xs bg-secondary text-secondary-foreground px-3 py-1.5 rounded-full font-medium">
                {getLanguageFlag(profile.preferred_language)} {getLanguageName(profile.preferred_language)}
              </span>
              {profile.secondary_languages?.map((l: string) => (
                <span key={l} className="flex items-center gap-1 text-xs bg-muted text-muted-foreground px-2.5 py-1 rounded-full">
                  {getLanguageFlag(l)} {getLanguageName(l)}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Calendar size={14} /> Membre depuis {new Date(profile.created_at).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</span>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
