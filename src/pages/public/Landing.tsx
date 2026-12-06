import { Link } from 'react-router';
import { motion } from 'motion/react';
import { Activity, BarChart3, Bot, Clock4, ClipboardCheck, FileSpreadsheet, GraduationCap, Radio, ShieldCheck, Smartphone, UserCog, Users } from 'lucide-react';
import { Button, StatusBadge } from '@/components/ui';
import type { EffectiveStatus } from '@/lib/status';
import type { ReactNode } from 'react';

const reveal = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } };

function PreviewCard({ name, role, status, time }: { name: string; role: string; status: EffectiveStatus; time: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/60 bg-white/95 p-3 shadow-lg">
      <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-brand to-brand-deep text-[13px] font-semibold text-white">{name.split(' ').slice(-2).map((w) => w[0]).join('')}</span>
      <div className="min-w-0 flex-1"><p className="truncate text-[13px] font-semibold text-ink">{name}</p><p className="truncate text-[11.5px] text-muted">{role}</p></div>
      <div className="text-right"><StatusBadge status={status} /><p className="mt-1 text-[10.5px] text-muted">{time}</p></div>
    </div>
  );
}

function Feature({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <motion.div {...reveal} className="card p-6">
      <div className="grid h-11 w-11 place-items-center rounded-xl bg-sky text-brand">{icon}</div>
      <h3 className="mt-4 text-[17px] font-semibold">{title}</h3>
      <p className="mt-1.5 text-[14px] text-ink-2">{children}</p>
    </motion.div>
  );
}

export default function Landing() {
  return (
    <div>
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(3,81,155,0.85),transparent_60%),radial-gradient(ellipse_at_bottom_left,rgba(244,112,37,0.18),transparent_55%)]" />
        <svg className="absolute inset-0 h-full w-full opacity-[0.07]" aria-hidden><defs><pattern id="g" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0v32" fill="none" stroke="white" /></pattern></defs><rect width="100%" height="100%" fill="url(#g)" /></svg>
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[1.1fr_1fr]">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[12px] font-medium text-gold">
              <Radio className="h-3.5 w-3.5" /> Real-Time Campus Presence Intelligence System
            </p>
            <h1 className="mt-5 text-[36px] font-bold leading-[1.1] text-white sm:text-[46px]">Know Who's Available.<br /><span className="text-gold">Connect Smarter.</span></h1>
            <p className="mt-5 max-w-xl text-[16px] text-white/80">A unified real-time campus platform that connects students, faculty, and university officials while simplifying placement attendance management.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/login"><Button size="lg" variant="gold">Sign In</Button></Link>
              <Link to="/register"><Button size="lg" className="!bg-white !text-brand hover:!bg-sky">Create Account</Button></Link>
              <a href="#features"><Button size="lg" variant="ghost" className="!text-white hover:!bg-white/10">Explore Features</Button></a>
            </div>
            <p className="mt-6 text-[12px] text-white/55">Final-year B.Tech IT project · Aditya University, Surampalem · Not an official university service.</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.15 }} className="relative">
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
              <div className="mb-3 flex items-center justify-between text-[12px] text-white/70"><span className="font-semibold text-white">Cabin Directory</span><span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 animate-pulse rounded-full bg-st-available" />Live</span></div>
              <div className="space-y-2.5">
                <PreviewCard name="Dr. Ananya Rao" role="Professor & Head (Demo)" status="available" time="Updated just now" />
                <PreviewCard name="Dr. Kiran Varma" role="Associate Professor (Demo)" status="in_meeting" time="Updated 12 min ago" />
                <PreviewCard name="Dr. Meera Iyer" role="Dean - T&P (Demo)" status="at_lunch" time="Back by 2:00 PM" />
                <PreviewCard name="Dr. Farhan Ali" role="Assistant Professor (Demo)" status="unconfirmed" time="Not confirmed today" />
              </div>
              <p className="mt-3 text-center text-[11px] text-white/50">Illustrative preview with fictional demo profiles</p>
            </div>
          </motion.div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20">
        <motion.div {...reveal} className="max-w-2xl">
          <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-orange">Two modules · one platform</p>
          <h2 className="mt-2 text-[28px] font-bold sm:text-[32px]">Built for how Aditya University actually works</h2>
        </motion.div>
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <motion.div {...reveal} className="card overflow-hidden">
            <div className="h-1.5 bg-gradient-to-r from-brand to-brand-deep" />
            <div className="p-6 sm:p-8">
              <Activity className="h-8 w-8 text-brand" />
              <h3 className="mt-4 text-[22px] font-bold">Live Faculty Availability</h3>
              <p className="mt-2 text-[15px] text-ink-2">Check whether a faculty member, HoD, Dean, Registrar or the Vice-Chancellor is in their cabin before you walk across campus. Officials and their assistants publish status in one tap; everyone sees it instantly.</p>
              <ul className="mt-4 grid gap-2 text-[14px] text-ink-2 sm:grid-cols-2">
                {['455+ faculty & officials from public university pages', 'Teams-style presence indicators', 'Automatic reset at 5:00 PM IST', 'Bookmarks & “notify me when available”'].map((t) => <li key={t} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-orange" />{t}</li>)}
              </ul>
            </div>
          </motion.div>
          <motion.div {...reveal} className="card overflow-hidden">
            <div className="h-1.5 bg-gradient-to-r from-orange to-gold" />
            <div className="p-6 sm:p-8">
              <ClipboardCheck className="h-8 w-8 text-orange" />
              <h3 className="mt-4 text-[22px] font-bold">Smart Placement Attendance</h3>
              <p className="mt-2 text-[15px] text-ink-2">Create placement programs for any company, upload eligible students from Excel or CSV, run independent Morning and Evening sessions, mark attendance in bulk and reach absent students' proctors in a tap.</p>
              <ul className="mt-4 grid gap-2 text-[14px] text-ink-2 sm:grid-cols-2">
                {['Excel/CSV import with smart column mapping', 'Historical roster snapshots per session', 'Live attendance analytics', 'CSV & Excel reports'].map((t) => <li key={t} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />{t}</li>)}
              </ul>
            </div>
          </motion.div>
        </div>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <Feature icon={<Radio className="h-5 w-5" />} title="Real-time campus updates">One canonical status per official, pushed live to every open directory — no refresh, no private previews.</Feature>
          <Feature icon={<Bot className="h-5 w-5" />} title="Ask Campus AI">Ask “Is the Registrar available?” and get answers grounded in the live database, respecting your role.</Feature>
          <Feature icon={<ShieldCheck className="h-5 w-5" />} title="Role-based dashboards">Students, operators, officials and placement faculty each see exactly what they need — enforced in PostgreSQL.</Feature>
          <Feature icon={<Smartphone className="h-5 w-5" />} title="Mobile-first">Designed for students walking around campus, installable as an app on your phone.</Feature>
          <Feature icon={<BarChart3 className="h-5 w-5" />} title="Attendance analytics">Attendance and completion rates, department breakdowns and Morning vs Evening comparisons.</Feature>
          <Feature icon={<FileSpreadsheet className="h-5 w-5" />} title="Works with your sheets">Upload the university's existing Excel rosters; leading zeros and roll numbers are preserved.</Feature>
        </div>
      </section>

      <section className="bg-white py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <motion.h2 {...reveal} className="text-[28px] font-bold sm:text-[32px]">How it works</motion.h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              { icon: <GraduationCap className="h-6 w-6" />, who: 'Students', steps: ['Register with your roll number', 'Search for a faculty member', 'Check their live availability', 'Visit the right cabin at the right time'] },
              { icon: <Users className="h-6 w-6" />, who: 'Officials', steps: ['Sign in with your employee ID', 'Set your availability in one tap', 'Manage placement programs if authorised', 'Share real-time information with campus'] },
              { icon: <UserCog className="h-6 w-6" />, who: 'Operators', steps: ['Sign in with your employee ID', 'View the officials assigned to you', 'Confirm their availability', 'Publish it instantly to everyone'] },
            ].map((c) => (
              <motion.div key={c.who} {...reveal} className="rounded-2xl border border-line bg-canvas p-6">
                <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-brand text-white">{c.icon}</span><h3 className="text-[18px] font-semibold">For {c.who}</h3></div>
                <ol className="mt-5 space-y-3">
                  {c.steps.map((s, i) => <li key={s} className="flex gap-3 text-[14px] text-ink-2"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gold/20 text-[12px] font-bold text-navy">{i + 1}</span>{s}</li>)}
                </ol>
              </motion.div>
            ))}
          </div>
          <motion.div {...reveal} className="mt-12 flex flex-col items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-brand to-brand-deep p-8 text-white sm:flex-row">
            <div className="flex items-center gap-3"><Clock4 className="h-8 w-8 text-gold" /><div><p className="text-[18px] font-semibold">Stop walking to empty cabins.</p><p className="text-[14px] text-white/75">Create your account in under a minute — no activation codes, no waiting for approval.</p></div></div>
            <Link to="/register"><Button variant="gold" size="lg">Get started</Button></Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
