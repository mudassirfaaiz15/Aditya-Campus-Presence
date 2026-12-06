import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Bell, BookMarked, CheckCheck, Trash2 } from 'lucide-react';
import { Button, Card, EmptyState, Field, PageHeader, Spinner } from '@/components/ui';
import { FacultyCard, FacultyDialog } from '@/components/faculty/FacultyParts';
import { useBookmarks, useDirectory, useSubscriptions, type Faculty } from '@/features/faculty/api';
import { useAuth } from '@/contexts/AuthContext';
import { errorMessage, supabase } from '@/lib/supabase';
import { formatDateTime } from '@/lib/time';
import { ChatPanel } from '@/components/ai/AskCampus';
import { useCanEdit } from './Directory';
import { Link } from 'react-router';

export function Bookmarks() {
  const { data, isPending } = useDirectory();
  const { ids } = useBookmarks();
  const { ids: subs } = useSubscriptions();
  const canEdit = useCanEdit();
  const [open, setOpen] = useState<Faculty | null>(null);
  const list = (data ?? []).filter((f) => ids.has(f.id));
  const live = open ? data?.find((f) => f.id === open.id) ?? open : null;
  return (
    <div>
      <PageHeader title="My Bookmarks" description={`Live availability of faculty you've saved · ${subs.size} availability alert${subs.size === 1 ? '' : 's'} active`} />
      {isPending ? <Spinner /> : list.length === 0 ? (
        <EmptyState icon={<BookMarked className="h-6 w-6" />} title="No bookmarks yet" description="Tap the bookmark icon on any faculty card to keep them here." action={<Link to="/directory"><Button>Browse directory</Button></Link>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{list.map((f, i) => <FacultyCard key={f.id} f={f} onOpen={setOpen} index={i} />)}</div>
      )}
      <FacultyDialog f={live} open={!!open} onOpenChange={(o) => !o && setOpen(null)} canEdit={live ? canEdit(live.id) : false} />
    </div>
  );
}

export function Notifications() {
  const qc = useQueryClient();
  const { data, isPending } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const { data, error } = await supabase.from('notifications').select('*').order('created_at', { ascending: false }).limit(100);
      if (error) throw error;
      return data as { id: string; title: string; body: string | null; read_at: string | null; created_at: string }[];
    },
  });
  const refresh = () => { qc.invalidateQueries({ queryKey: ['notifications'] }); qc.invalidateQueries({ queryKey: ['notifications-unread'] }); };
  const markAll = useMutation({ mutationFn: async () => { const { error } = await supabase.from('notifications').update({ read_at: new Date().toISOString() }).is('read_at', null); if (error) throw error; }, onSuccess: refresh });
  const clear = useMutation({ mutationFn: async () => { const { error } = await supabase.from('notifications').delete().not('id', 'is', null); if (error) throw error; }, onSuccess: () => { refresh(); toast.success('Notifications cleared'); } });
  const markOne = async (id: string) => { await supabase.from('notifications').update({ read_at: new Date().toISOString() }).eq('id', id); refresh(); };
  return (
    <div className="max-w-3xl">
      <PageHeader title="Notifications" description="Alerts when faculty you follow become available." actions={<><Button variant="secondary" size="sm" onClick={() => markAll.mutate()} loading={markAll.isPending}><CheckCheck className="h-4 w-4" /> Mark all read</Button><Button variant="secondary" size="sm" onClick={() => clear.mutate()} loading={clear.isPending}><Trash2 className="h-4 w-4" /> Clear</Button></>} />
      {isPending ? <Spinner /> : !data?.length ? (
        <EmptyState icon={<Bell className="h-6 w-6" />} title="You're all caught up" description="Open a faculty profile and choose “Notify when available” to get alerts here." />
      ) : (
        <ul className="card divide-y divide-line">
          {data.map((n) => (
            <li key={n.id} className={`flex items-start gap-3 px-4 py-3 ${n.read_at ? '' : 'bg-sky/50'}`}>
              <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read_at ? 'bg-transparent' : 'bg-orange'}`} />
              <div className="flex-1"><p className="text-[14px] font-semibold">{n.title}</p>{n.body && <p className="text-[13px] text-ink-2">{n.body}</p>}<p className="mt-0.5 text-[12px] text-muted">{formatDateTime(n.created_at)}</p></div>
              {!n.read_at && <button className="text-[12px] font-semibold text-brand" onClick={() => markOne(n.id)}>Mark read</button>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function AskCampusPage() {
  return (
    <div className="max-w-3xl">
      <PageHeader eyebrow="AI assistant" title="Ask Campus" description="Ask about live faculty availability, senior officials, or — if you're placement faculty — attendance in your sessions." />
      <ChatPanel />
    </div>
  );
}

export function ProfilePage() {
  const { ctx, refreshContext } = useAuth();
  const p = ctx?.profile;
  const { register, handleSubmit, formState } = useForm({ values: { full_name: p?.full_name ?? '', department: p?.department ?? '', academic_year: p?.academic_year ?? '', section: p?.section ?? '', contact_email: p?.contact_email ?? '' } });
  if (!p) return <Spinner />;
  const save = handleSubmit(async (v) => {
    const { error } = await supabase.from('profiles').update({ full_name: v.full_name.trim(), department: v.department || null, academic_year: v.academic_year || null, section: v.section || null, contact_email: v.contact_email || null }).eq('id', p.id);
    if (error) return toast.error(errorMessage(error));
    toast.success('Profile saved');
    refreshContext();
  });
  return (
    <div className="max-w-2xl">
      <PageHeader title="My Profile" />
      <Card className="p-6">
        <div className="mb-5 grid grid-cols-2 gap-3 text-[14px]">
          <div><p className="text-muted">{p.account_type === 'student' ? 'Roll number' : 'Employee ID'}</p><p className="font-semibold">{p.identifier}</p></div>
          <div><p className="text-muted">Roles</p><p className="font-semibold capitalize">{ctx?.roles.join(', ')}</p></div>
        </div>
        <form onSubmit={save} className="space-y-4">
          <Field label="Full name" htmlFor="pf-name"><input id="pf-name" className="input" {...register('full_name', { required: true, minLength: 2 })} /></Field>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Department" htmlFor="pf-d"><input id="pf-d" className="input" {...register('department')} /></Field>
            <Field label="Year" htmlFor="pf-y"><input id="pf-y" className="input" {...register('academic_year')} /></Field>
            <Field label="Section" htmlFor="pf-s"><input id="pf-s" className="input" {...register('section')} /></Field>
          </div>
          <Field label="Contact email (optional)" htmlFor="pf-e"><input id="pf-e" type="email" className="input" {...register('contact_email')} /></Field>
          <Button type="submit" loading={formState.isSubmitting}>Save changes</Button>
        </form>
      </Card>
    </div>
  );
}

export function SettingsPage() {
  const { session } = useAuth();
  const qc = useQueryClient();
  const { data: prefs } = useQuery({
    queryKey: ['prefs'],
    queryFn: async () => (await supabase.from('user_preferences').select('*').maybeSingle()).data as { notify_in_app: boolean; notify_browser: boolean } | null,
  });
  const setPref = async (patch: Record<string, boolean>) => {
    const { error } = await supabase.from('user_preferences').upsert({ user_id: session!.user.id, ...prefs, ...patch, updated_at: new Date().toISOString() });
    if (error) toast.error(errorMessage(error)); else { qc.invalidateQueries({ queryKey: ['prefs'] }); toast.success('Preferences saved'); }
  };
  const { register, handleSubmit, reset, formState } = useForm({ defaultValues: { password: '', confirm: '' } });
  const changePw = handleSubmit(async (v) => {
    if (v.password.length < 8 || !/[A-Za-z]/.test(v.password) || !/\d/.test(v.password)) return toast.error('Password must be 8+ characters with letters and numbers');
    if (v.password !== v.confirm) return toast.error('Passwords do not match');
    const { error } = await supabase.auth.updateUser({ password: v.password });
    if (error) return toast.error(errorMessage(error));
    toast.success('Password changed');
    reset();
  });
  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader title="Settings" />
      <Card className="p-6">
        <h2 className="text-[16px] font-semibold">Notifications</h2>
        <label className="mt-4 flex items-center justify-between gap-4 text-[14px]"><span>In-app alerts when followed faculty become available</span><input type="checkbox" className="h-5 w-5 accent-[#03519B]" checked={prefs?.notify_in_app ?? true} onChange={(e) => setPref({ notify_in_app: e.target.checked })} /></label>
        <label className="mt-3 flex items-center justify-between gap-4 text-[14px]"><span>Browser notifications (optional, asks permission)</span><input type="checkbox" className="h-5 w-5 accent-[#03519B]" checked={prefs?.notify_browser ?? false} onChange={async (e) => {
          if (e.target.checked && typeof Notification !== 'undefined') { const p = await Notification.requestPermission(); if (p !== 'granted') return toast.error('Browser notifications were not allowed'); }
          setPref({ notify_browser: e.target.checked });
        }} /></label>
      </Card>
      <Card className="p-6">
        <h2 className="text-[16px] font-semibold">Change password</h2>
        <form onSubmit={changePw} className="mt-4 space-y-3">
          <Field label="New password" htmlFor="np"><input id="np" type="password" autoComplete="new-password" className="input" {...register('password')} /></Field>
          <Field label="Confirm new password" htmlFor="npc"><input id="npc" type="password" autoComplete="new-password" className="input" {...register('confirm')} /></Field>
          <Button type="submit" loading={formState.isSubmitting}>Update password</Button>
        </form>
      </Card>
    </div>
  );
}
