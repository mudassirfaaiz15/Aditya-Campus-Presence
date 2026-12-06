import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { DropdownMenu } from 'radix-ui';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Bell, BookMarked, Bot, ChevronDown, ClipboardCheck, FileBarChart, HelpCircle, LayoutDashboard, LogOut, Menu, Search, Settings, Shield,
  UserCircle2, UserCog, Users, X, Activity, Wifi, WifiOff, RefreshCw,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';
import { STATUS_META, PICKER_STATUSES } from '@/lib/status';
import { StatusDot } from '@/components/ui';
import { Avatar } from '@/components/faculty/FacultyParts';
import { useFacultyMap, useLiveStatusChannel, usePublishStatus, type LiveState } from '@/features/faculty/api';
import { AskCampusWidget } from '@/components/ai/AskCampus';

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="Campus Presence home">
      <img src="/favicon.svg" alt="" width={34} height={34} className="rounded-lg" />
      <span className="leading-tight">
        <span className={cn('block text-[16px] font-bold tracking-tight', light ? 'text-white' : 'text-navy')}>Campus Presence</span>
        <span className={cn('block text-[10.5px] font-medium uppercase tracking-[0.14em]', light ? 'text-gold' : 'text-orange')}>Aditya University</span>
      </span>
    </Link>
  );
}

export function Footer() {
  return (
    <footer className="mt-auto bg-navy text-white/70">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-[12.5px] sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>Campus Presence — Real-Time Campus Presence Intelligence System · Final-year B.Tech IT project, Aditya University, Surampalem. An academic project; not an official university service.</p>
        <nav className="flex gap-4"><Link to="/help" className="hover:text-white">Help</Link><a href="https://github.com/mudassirfaaiz15/Aditya-Campus-Presence" className="hover:text-white" target="_blank" rel="noreferrer">GitHub</a></nav>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-4 py-4 text-center text-[13px] font-semibold tracking-wide sm:px-6">
          <span className="bg-gradient-to-r from-[#e9cf7a] via-gold to-[#b8922a] bg-clip-text text-transparent">Made by Mudassir Faaiz &amp; Team</span>
        </p>
      </div>
    </footer>
  );
}

export function PublicLayout({ children }: { children?: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b border-line/70 bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <nav className="flex items-center gap-2">
            <Link to="/help" className="hidden rounded-lg px-3 py-2 text-[14px] font-medium text-ink-2 hover:text-brand sm:block">How it works</Link>
            <Link to="/login" className="rounded-lg px-3 py-2 text-[14px] font-semibold text-brand hover:bg-sky">Sign in</Link>
            <Link to="/register" className="rounded-lg bg-brand px-4 py-2 text-[14px] font-semibold text-white hover:bg-brand-deep">Create account</Link>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children ?? <Outlet />}</main>
      <Footer />
    </div>
  );
}

interface NavItem { to: string; label: string; icon: typeof Bell; show: boolean }

function useNav(): NavItem[] {
  const { isOfficial, isOperator, isAdmin, ctx } = useAuth();
  return [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, show: true },
    { to: '/directory', label: 'Cabin Directory', icon: Search, show: true },
    { to: '/availability', label: 'Update Availability', icon: Activity, show: isOfficial || isAdmin },
    { to: '/operator', label: 'My Assigned Officials', icon: UserCog, show: isOperator },
    { to: '/programs', label: 'Placement Programs', icon: ClipboardCheck, show: !!ctx?.can_manage_placements },
    { to: '/reports', label: 'Reports', icon: FileBarChart, show: !!ctx?.can_manage_placements },
    { to: '/bookmarks', label: 'Bookmarks', icon: BookMarked, show: true },
    { to: '/ask-campus', label: 'Ask Campus', icon: Bot, show: true },
    { to: '/admin', label: 'Administration', icon: Shield, show: isAdmin },
    { to: '/help', label: 'Help Center', icon: HelpCircle, show: true },
  ].filter((n) => n.show);
}

function LiveIndicator({ state }: { state: LiveState }) {
  const cfg = {
    live: { icon: Wifi, text: 'Live', cls: 'text-st-available' },
    connecting: { icon: RefreshCw, text: 'Connecting', cls: 'text-muted animate-pulse' },
    reconnecting: { icon: RefreshCw, text: 'Reconnecting', cls: 'text-st-meeting' },
    offline: { icon: WifiOff, text: 'Offline', cls: 'text-st-unavailable' },
  }[state];
  const Icon = cfg.icon;
  return (
    <span className={cn('hidden items-center gap-1.5 rounded-full bg-subtle px-2.5 py-1 text-[12px] font-medium md:inline-flex', cfg.cls)} role="status" aria-live="polite" title="Realtime connection">
      <Icon className="h-3.5 w-3.5" /> {cfg.text}
    </span>
  );
}

function NotificationBell() {
  const { session } = useAuth();
  const qc = useQueryClient();
  const { data: unread = 0 } = useQuery({
    queryKey: ['notifications-unread', session?.user.id],
    enabled: !!session,
    queryFn: async () => {
      const { count } = await supabase.from('notifications').select('id', { count: 'exact', head: true }).is('read_at', null);
      return count ?? 0;
    },
  });
  useEffect(() => {
    if (!session) return;
    const ch = supabase
      .channel('my-notifications')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${session.user.id}` }, (p) => {
        qc.invalidateQueries({ queryKey: ['notifications-unread'] });
        qc.invalidateQueries({ queryKey: ['notifications'] });
        const n = p.new as { title: string; body: string | null };
        import('sonner').then(({ toast }) => toast(n.title, { description: n.body ?? undefined, icon: <Bell className="h-4 w-4 text-brand" /> }));
        if (typeof Notification !== 'undefined' && Notification.permission === 'granted' && document.hidden) new Notification(n.title, { body: n.body ?? undefined, icon: '/favicon.svg' });
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [session, qc]);
  return (
    <Link to="/notifications" className="relative rounded-lg p-2 text-ink-2 hover:bg-subtle hover:text-brand" aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}>
      <Bell className="h-5 w-5" />
      <AnimatePresence>
        {unread > 0 && (
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-orange px-1 text-[10px] font-bold text-white">
            {unread > 9 ? '9+' : unread}
          </motion.span>
        )}
      </AnimatePresence>
    </Link>
  );
}

function AvatarMenu() {
  const { ctx, isOfficial, isAdmin, isOperator, signOut } = useAuth();
  const navigate = useNavigate();
  const facultyMap = useFacultyMap();
  const publish = usePublishStatus();
  const linked = ctx?.linked_faculty_id ? facultyMap.get(ctx.linked_faculty_id) : undefined;
  const p = ctx?.profile;
  if (!p) return <span className="skeleton h-9 w-9 rounded-full" />;
  const roleLabel = isAdmin ? 'Administrator' : isOfficial ? 'Official' : isOperator ? 'Operator' : 'Student';
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className="flex items-center gap-2 rounded-full p-0.5 pr-2 hover:bg-subtle" aria-label="Open account menu">
        <Avatar name={p.full_name} src={linked?.photo_url ?? p.avatar_url} size={36} status={isOfficial && linked ? linked.effective_status : null} />
        <ChevronDown className="hidden h-4 w-4 text-muted sm:block" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={8} className="z-50 w-72 rounded-xl border border-line bg-white p-1.5 shadow-xl">
          <div className="px-3 py-2.5">
            <p className="truncate text-[14px] font-semibold">{p.full_name}</p>
            <p className="text-[12px] text-muted">{roleLabel} · {p.account_type === 'student' ? 'Roll No.' : 'Employee ID'} {p.identifier}</p>
            {isOfficial && linked && (
              <p className="mt-1.5 inline-flex items-center gap-1.5 text-[12px] font-medium" style={{ color: STATUS_META[linked.effective_status].fg }}>
                <StatusDot status={linked.effective_status} size={8} /> {STATUS_META[linked.effective_status].label}
              </p>
            )}
          </div>
          {isOfficial && linked && (
            <>
              <DropdownMenu.Separator className="my-1 h-px bg-line" />
              <DropdownMenu.Sub>
                <DropdownMenu.SubTrigger className="flex cursor-default items-center gap-2 rounded-lg px-3 py-2 text-[14px] outline-none data-[highlighted]:bg-subtle">
                  <Activity className="h-4 w-4 text-muted" /> Set availability
                </DropdownMenu.SubTrigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.SubContent sideOffset={6} className="z-50 w-52 rounded-xl border border-line bg-white p-1.5 shadow-xl">
                    {PICKER_STATUSES.map((s) => (
                      <DropdownMenu.Item key={s} onSelect={() => publish.mutate({ facultyId: linked.id, status: s })}
                        className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-[14px] outline-none data-[highlighted]:bg-subtle">
                        <StatusDot status={s} size={10} /> {STATUS_META[s].label}
                      </DropdownMenu.Item>
                    ))}
                  </DropdownMenu.SubContent>
                </DropdownMenu.Portal>
              </DropdownMenu.Sub>
              <DropdownMenu.Item onSelect={() => publish.mutate({ facultyId: linked.id, status: null })} className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-[14px] outline-none data-[highlighted]:bg-subtle">
                <X className="h-4 w-4 text-muted" /> Clear status
              </DropdownMenu.Item>
            </>
          )}
          <DropdownMenu.Separator className="my-1 h-px bg-line" />
          <DropdownMenu.Item onSelect={() => navigate('/profile')} className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-[14px] outline-none data-[highlighted]:bg-subtle"><UserCircle2 className="h-4 w-4 text-muted" /> My Profile</DropdownMenu.Item>
          <DropdownMenu.Item onSelect={() => navigate('/settings')} className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-[14px] outline-none data-[highlighted]:bg-subtle"><Settings className="h-4 w-4 text-muted" /> Settings</DropdownMenu.Item>
          <DropdownMenu.Separator className="my-1 h-px bg-line" />
          <DropdownMenu.Item onSelect={async () => { await signOut(); navigate('/login'); }} className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-[14px] text-st-unavailable outline-none data-[highlighted]:bg-red-50"><LogOut className="h-4 w-4" /> Sign out</DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

export function AppLayout() {
  const nav = useNav();
  const live = useLiveStatusChannel();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setMobileOpen(false), [location.pathname]);

  const links = (
    <nav className="flex flex-col gap-0.5" aria-label="Main">
      {nav.map((n) => (
        <NavLink key={n.to} to={n.to} end={n.to === '/dashboard'}
          className={({ isActive }) => cn('flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] font-medium transition', isActive ? 'bg-brand text-white shadow-sm' : 'text-ink-2 hover:bg-white hover:text-brand')}>
          <n.icon className="h-[18px] w-[18px]" /> {n.label}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:p-2">Skip to content</a>
      <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur">
        <div className="h-[3px] bg-gradient-to-r from-brand via-brand-deep to-orange" />
        <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-3 px-4 sm:px-6">
          <button className="rounded-lg p-2 text-ink-2 hover:bg-subtle lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu className="h-5 w-5" /></button>
          <Logo />
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <LiveIndicator state={live} />
            <Link to="/directory" className="rounded-lg p-2 text-ink-2 hover:bg-subtle hover:text-brand" aria-label="Search faculty"><Search className="h-5 w-5" /></Link>
            <NotificationBell />
            <AvatarMenu />
          </div>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-[1440px] flex-1">
        <aside className="sticky top-[67px] hidden h-[calc(100dvh-67px)] w-64 shrink-0 overflow-y-auto border-r border-line bg-canvas p-4 lg:block">
          {links}
          <div className="mt-6 rounded-xl bg-gradient-to-br from-navy to-brand-deep p-4 text-white">
            <Users className="h-5 w-5 text-gold" />
            <p className="mt-2 text-[13px] font-semibold">Daily reset at 5:00 PM IST</p>
            <p className="mt-1 text-[12px] text-white/70">Statuses return to Unconfirmed every evening (Mon–Sat) so nothing stale misleads students.</p>
          </div>
        </aside>
        <AnimatePresence>
          {mobileOpen && (
            <>
              <motion.div className="fixed inset-0 z-50 bg-navy/40 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileOpen(false)} />
              <motion.aside className="fixed inset-y-0 left-0 z-50 w-72 overflow-y-auto bg-canvas p-4 shadow-2xl lg:hidden" initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }} transition={{ type: 'spring', damping: 30, stiffness: 300 }}>
                <div className="mb-4 flex items-center justify-between"><Logo /><button onClick={() => setMobileOpen(false)} className="rounded-lg p-2 hover:bg-subtle" aria-label="Close navigation"><X className="h-5 w-5" /></button></div>
                {links}
              </motion.aside>
            </>
          )}
        </AnimatePresence>
        <main id="main" className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <motion.div key={location.pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
            <Outlet />
          </motion.div>
        </main>
      </div>
      <AskCampusWidget />
      <Footer />
    </div>
  );
}
