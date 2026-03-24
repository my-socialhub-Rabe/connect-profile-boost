import { Link, useLocation } from 'react-router-dom';
import { Home, Compass, MessageCircle, User, Plus, Menu, X, Video } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import UserAvatar from '@/components/UserAvatar';
import StatusDot from '@/components/StatusDot';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getLanguageFlag } from '@/lib/translation';

const navItems = [
  { to: '/', icon: Home, label: 'Accueil' },
  { to: '/messages', icon: MessageCircle, label: 'Messages' },
  { to: '/explore', icon: Compass, label: 'Explorer' },
  { to: '/profile', icon: User, label: 'Profil' },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  // Hide bottom nav for conversation/meeting pages on mobile
  const hideBottomNav = location.pathname.startsWith('/messages/') || location.pathname.startsWith('/meeting');

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-[240px] border-r border-border bg-sidebar fixed inset-y-0 left-0 z-30">
        <div className="p-5 pb-3">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-hero-gradient flex items-center justify-center shadow-card">
              <span className="text-primary-foreground font-bold text-sm">S</span>
            </div>
            <span className="font-bold text-lg text-foreground tracking-tight">SocialHub</span>
          </Link>
        </div>

        <nav className="flex-1 px-3 space-y-0.5 mt-2">
          {navItems.map((item) => {
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  active
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </Link>
            );
          })}
          <Link
            to="/meeting/new"
            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
              isActive('/meeting')
                ? 'bg-primary text-primary-foreground shadow-md'
                : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
            }`}
          >
            <Video size={18} />
            Réunion
          </Link>
        </nav>

        <div className="px-3 pb-2">
          <Link
            to="/messages"
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-md hover:opacity-90 transition-opacity"
          >
            <Plus size={18} />
            Nouveau message
          </Link>
        </div>

        <div className="px-3 pb-3 border-t border-border pt-3">
          <Link to="/profile" className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-sidebar-accent transition-colors">
            <div className="relative">
              <UserAvatar src={profile?.avatar_url} userId={user?.id} size="sm" />
              <StatusDot status={profile?.online_status || 'offline'} size="sm" className="absolute -bottom-0.5 -right-0.5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground truncate">{profile?.full_name || 'Profil'}</p>
              <p className="text-xs text-muted-foreground truncate flex items-center gap-1">
                {profile?.preferred_language && (
                  <span>{getLanguageFlag(profile.preferred_language)}</span>
                )}
                @{profile?.username || user?.email?.split('@')[0]}
              </p>
            </div>
          </Link>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 glass px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-hero-gradient flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-xs">S</span>
          </div>
          <span className="font-bold text-foreground">SocialHub</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link to="/meeting/new" className="p-2 rounded-lg hover:bg-muted text-muted-foreground">
            <Video size={18} />
          </Link>
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 rounded-lg hover:bg-muted">
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 md:hidden"
          >
            <div className="absolute inset-0 bg-foreground/20" onClick={() => setMobileMenuOpen(false)} />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25 }}
              className="relative w-[280px] h-full bg-card shadow-elevated flex flex-col"
            >
              <div className="p-5 border-b border-border">
                <Link to="/profile" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3">
                  <div className="relative">
                    <UserAvatar src={profile?.avatar_url} userId={user?.id} size="md" />
                    <StatusDot status={profile?.online_status || 'offline'} className="absolute -bottom-0.5 -right-0.5" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{profile?.full_name}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      {profile?.preferred_language && <span>{getLanguageFlag(profile.preferred_language)}</span>}
                      @{profile?.username || user?.email?.split('@')[0]}
                    </p>
                  </div>
                </Link>
              </div>
              <nav className="flex-1 p-3 space-y-0.5">
                {[...navItems, { to: '/meeting/new', icon: Video, label: 'Réunion' }].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-all ${
                      isActive(item.to) ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-muted'
                    }`}
                  >
                    <item.icon size={18} />
                    {item.label}
                  </Link>
                ))}
              </nav>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Nav */}
      {!hideBottomNav && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 glass safe-bottom">
          <nav className="flex items-center justify-around py-2">
            {navItems.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all ${
                    active ? 'text-primary' : 'text-muted-foreground'
                  }`}
                >
                  <item.icon size={20} strokeWidth={active ? 2.5 : 1.5} />
                  <span className="text-[10px] font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 md:ml-[240px] pt-14 md:pt-0 pb-20 md:pb-0">
        <div className="max-w-4xl mx-auto px-4 py-4 md:px-8 md:py-6">
          {children}
        </div>
      </main>
    </div>
  );
}
