import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { SUPPORTED_LANGUAGES, getLanguageName } from '@/lib/translation';
import { motion } from 'framer-motion';
import { MapPin, Calendar, Globe, Settings, Camera, LogOut, Check, Video } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'react-router-dom';
import { publications } from '@/data/mockData';
import PublicationCard from '@/components/PublicationCard';

export default function ProfilePage() {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const [profile, setProfile] = useState<any>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ full_name: '', bio: '', preferred_language: 'fr', secondary_languages: [] as string[] });

  useEffect(() => {
    if (!user) return;
    loadProfile();
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;
    const { data } = await supabase.from('profiles').select('*').eq('user_id', user.id).single();
    if (data) {
      setProfile(data);
      setForm({
        full_name: data.full_name || '',
        bio: data.bio || '',
        preferred_language: data.preferred_language || 'fr',
        secondary_languages: data.secondary_languages || [],
      });
    }
  };

  const saveProfile = async () => {
    if (!user) return;
    const { error } = await supabase.from('profiles').update({
      full_name: form.full_name,
      bio: form.bio,
      preferred_language: form.preferred_language,
      secondary_languages: form.secondary_languages,
    }).eq('user_id', user.id);

    if (error) {
      toast({ title: 'Erreur', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Profil mis à jour !' });
      setEditing(false);
      loadProfile();
    }
  };

  const toggleSecondaryLang = (code: string) => {
    setForm(prev => ({
      ...prev,
      secondary_languages: prev.secondary_languages.includes(code)
        ? prev.secondary_languages.filter(l => l !== code)
        : [...prev.secondary_languages, code],
    }));
  };

  const demoPubs = publications.slice(0, 2);

  if (!profile) return <div className="text-center py-12 text-muted-foreground">Chargement...</div>;

  return (
    <div className="space-y-6">
      {/* Cover */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative">
        <div className="h-40 md:h-52 bg-hero-gradient rounded-2xl overflow-hidden relative">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_70%,rgba(255,255,255,0.1),transparent_50%)]" />
        </div>
        <div className="relative -mt-14 ml-6 flex items-end gap-4">
          <img
            src={profile.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.user_id}`}
            alt={profile.full_name}
            className="w-28 h-28 rounded-2xl border-4 border-card bg-muted shadow-elevated"
          />
        </div>
      </motion.div>

      {/* Info */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <div className="flex items-start justify-between mb-3">
          <div>
            <h1 className="text-2xl font-bold text-foreground">{profile.full_name}</h1>
            <p className="text-muted-foreground text-sm">@{profile.username || user?.email?.split('@')[0]}</p>
          </div>
          <div className="flex gap-2">
            <Link
              to="/meeting/new"
              className="flex items-center gap-1.5 border border-border px-3 py-2 rounded-xl text-sm font-medium text-foreground hover:bg-muted transition-colors"
            >
              <Video size={14} />
            </Link>
            <button
              onClick={() => editing ? saveProfile() : setEditing(true)}
              className="flex items-center gap-2 border border-border px-4 py-2 rounded-xl text-sm font-medium text-foreground hover:bg-muted transition-colors"
            >
              {editing ? <><Check size={16} /> Sauvegarder</> : <><Settings size={16} /> Modifier</>}
            </button>
            <button
              onClick={signOut}
              className="p-2 rounded-xl border border-border text-destructive hover:bg-destructive/5 transition-colors"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>

        {editing ? (
          <div className="space-y-4 bg-card border border-border rounded-2xl p-5">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Nom complet</label>
              <input
                value={form.full_name}
                onChange={(e) => setForm(prev => ({ ...prev, full_name: e.target.value }))}
                className="w-full px-3 py-2.5 bg-background border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Bio</label>
              <textarea
                value={form.bio}
                onChange={(e) => setForm(prev => ({ ...prev, bio: e.target.value }))}
                rows={3}
                className="w-full px-3 py-2.5 bg-background border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
              />
            </div>

            {/* Language Settings */}
            <div className="border-t border-border pt-4">
              <div className="flex items-center gap-2 mb-3">
                <Globe size={16} className="text-primary" />
                <h3 className="font-semibold text-foreground text-sm">Paramètres de langue</h3>
              </div>

              <div className="mb-4">
                <label className="text-xs font-medium text-muted-foreground mb-2 block">Langue préférée (messages traduits vers cette langue)</label>
                <div className="grid grid-cols-3 gap-2">
                  {SUPPORTED_LANGUAGES.slice(0, 12).map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => setForm(prev => ({ ...prev, preferred_language: lang.code }))}
                      className={`px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                        form.preferred_language === lang.code
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-secondary text-secondary-foreground hover:bg-primary/10'
                      }`}
                    >
                      {lang.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground mb-2 block">Langues secondaires (langues que vous comprenez)</label>
                <div className="flex flex-wrap gap-2">
                  {SUPPORTED_LANGUAGES.filter(l => l.code !== form.preferred_language).slice(0, 10).map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => toggleSecondaryLang(lang.code)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                        form.secondary_languages.includes(lang.code)
                          ? 'bg-info/15 text-info border border-info/30'
                          : 'bg-secondary text-secondary-foreground hover:bg-primary/10'
                      }`}
                    >
                      {form.secondary_languages.includes(lang.code) && <Check size={10} className="inline mr-1" />}
                      {lang.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            <p className="text-sm text-foreground mb-3">{profile.bio || 'Aucune bio'}</p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground mb-3">
              <span className="flex items-center gap-1"><Globe size={14} className="text-primary" /> {getLanguageName(profile.preferred_language)}</span>
              {profile.secondary_languages?.length > 0 && (
                <span className="flex items-center gap-1">
                  + {profile.secondary_languages.map((l: string) => getLanguageName(l)).join(', ')}
                </span>
              )}
              <span className="flex items-center gap-1"><Calendar size={14} /> Membre depuis {new Date(profile.created_at).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</span>
            </div>
            <div className="flex gap-6">
              <div><span className="font-bold text-foreground">{profile.followers || 0}</span> <span className="text-sm text-muted-foreground">abonnés</span></div>
              <div><span className="font-bold text-foreground">{profile.following || 0}</span> <span className="text-sm text-muted-foreground">abonnements</span></div>
            </div>
          </>
        )}
      </motion.div>

      {/* Publications */}
      {!editing && (
        <div>
          <h2 className="font-bold text-foreground mb-4">Publications récentes</h2>
          <div className="space-y-5">
            {demoPubs.map((pub, i) => (
              <PublicationCard key={pub.id} publication={pub} index={i} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
