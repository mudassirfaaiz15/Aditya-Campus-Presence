import { Link } from 'react-router';
import { motion } from 'motion/react';
import { Activity, ArrowRight, Bot, ClipboardCheck, GraduationCap, UserCog, Users } from 'lucide-react';
import { StatusBadge } from '@/components/ui';
import type { EffectiveStatus } from '@/lib/status';

const ease = [0.22, 1, 0.36, 1] as const;
const reveal = { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.6, ease } };

function PreviewRow({ name, role, status, time }: { name: string; role: string; status: EffectiveStatus; time: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-white px-3.5 py-3 shadow-[0_1px_2px_rgb(11_35_67/0.06)]">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-navy text-[12.5px] font-semibold text-white">{name.split(' ').slice(-2).map((w) => w[0]).join('')}</span>
      <div className="min-w-0 flex-1"><p className="truncate text-[13.5px] font-semibold text-ink">{name}</p><p className="truncate text-[11.5px] text-muted">{role}</p></div>
      <div className="text-right"><StatusBadge status={status} /><p className="mt-1 text-[10.5px] text-muted">{time}</p></div>
    </div>
  );
}

const STATS = [
  { value: '455', label: 'Faculty & official profiles' },
  { value: 'Live', label: 'Status pushed to every screen' },
  { value: '5 PM', label: 'Automatic daily reset (IST)' },
  { value: '3', label: 'Sign-in roles, no approvals' },
];

const ROLES = [
  { icon: GraduationCap, who: 'Students', text: 'Search any faculty member or official, see whether they are in their cabin right now, and get notified when they become available.' },
  { icon: Users, who: 'Officials', text: 'Set your availability once from the avatar menu. Everyone sees the same status instantly, and it resets itself every evening.' },
  { icon: UserCog, who: 'Operators', text: 'Personal assistants update the officials assigned to them, so the Vice-Chancellor’s or Dean’s status is always current.' },
];

export default function Landing() {
  return (
    <div>
      {/* Hero — campus photograph under a navy wash */}
      <section className="relative isolate overflow-hidden bg-navy text-white">
        <img src="/images/campus-gate.webp" alt="" className="absolute inset-0 -z-20 h-full w-full scale-105 object-cover object-center" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,rgba(11,35,67,0.96)_0%,rgba(11,35,67,0.88)_45%,rgba(11,35,67,0.55)_100%)]" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-28 pt-16 sm:px-6 md:pt-24 lg:grid-cols-[1.15fr_1fr]">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
            <p className="eyebrow">Real-time campus presence</p>
            <h1 className="mt-4 font-display text-[40px] font-semibold leading-[1.06] tracking-[-0.02em] text-white sm:text-[56px]">
              Know who’s available.<br /><span className="italic text-gold">Connect smarter.</span>
            </h1>
            <p className="mt-6 max-w-lg text-[16.5px] leading-relaxed text-white/80">
              Live cabin availability for faculty and university officials, placement attendance that starts from your Excel sheet, and answers about campus in one place.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link to="/login" className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-[15px] font-semibold text-navy shadow-lg shadow-black/20 transition hover:bg-[#d2a84a]">
                Sign in <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/register" className="rounded-full border border-white/30 px-6 py-3 text-[15px] font-semibold text-white transition hover:border-white hover:bg-white/10">
                Create account
              </Link>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.15, ease }}
            className="rounded-2xl border border-white/15 bg-white/10 p-3 shadow-2xl backdrop-blur-md sm:p-4">
            <div className="mb-3 flex items-center justify-between px-1 text-[12px] text-white/75">
              <span className="font-semibold text-white">Cabin Directory</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 animate-pulse rounded-full bg-st-available" />Live</span>
            </div>
            <div className="space-y-2">
              <PreviewRow name="Dr. Ananya Rao" role="Professor & Head (Demo)" status="available" time="Updated just now" />
              <PreviewRow name="Dr. Kiran Varma" role="Associate Professor (Demo)" status="in_meeting" time="12 min ago" />
              <PreviewRow name="Dr. Meera Iyer" role="Dean – T&P (Demo)" status="at_lunch" time="Back by 2:00 PM" />
            </div>
            <p className="mt-3 text-center text-[11px] text-white/55">Illustrative preview · fictional demo profiles</p>
          </motion.div>
        </div>
      </section>

      {/* Stats strip overlapping the hero */}
      <section className="relative z-10 mx-auto -mt-14 max-w-6xl px-4 sm:px-6">
        <motion.div {...reveal} className="grid grid-cols-2 overflow-hidden rounded-2xl border border-line bg-white shadow-[0_18px_40px_-20px_rgb(11_35_67/0.35)] md:grid-cols-4">
          {STATS.map((s, i) => (
            <div key={s.label} className={`px-6 py-6 ${i % 2 ? 'border-l border-line' : ''} ${i > 1 ? 'border-t border-line md:border-t-0' : ''} ${i === 2 ? 'md:border-l' : ''}`}>
              <p className="font-display text-[30px] font-semibold leading-none text-navy">{s.value}</p>
              <p className="mt-2 text-[13px] text-muted">{s.label}</p>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Two modules */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-24">
        <motion.div {...reveal} className="max-w-2xl">
          <p className="eyebrow">What it does</p>
          <h2 className="mt-3 font-display text-[32px] font-semibold leading-tight sm:text-[40px]">Two everyday problems, solved in real time</h2>
        </motion.div>
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {[
            { icon: Activity, tone: 'text-brand bg-sky', title: 'Live faculty availability', body: 'Check whether a professor, HoD, Dean, the Registrar or the Vice-Chancellor is in their cabin before walking across campus. One status per person, updated by them or their assistant, seen by everyone at once.', points: ['Available, In a meeting, At lunch, On leave', 'Bookmarks and “notify me when available”', 'Typo-tolerant search across departments'] },
            { icon: ClipboardCheck, tone: 'text-[#9a6f16] bg-gold-soft', title: 'Placement attendance', body: 'Create a program for any recruiter, import the eligible students from Excel or CSV, run Morning and Evening sessions, and mark attendance individually or in bulk.', points: ['Smart column mapping and validation', 'Department-wise and session analytics', 'CSV and Excel exports for the T&P cell'] },
          ].map((m) => (
            <motion.article key={m.title} {...reveal} className="group rounded-2xl border border-line bg-white p-7 transition-shadow duration-300 hover:shadow-[0_18px_40px_-24px_rgb(11_35_67/0.4)] sm:p-9">
              <span className={`grid h-12 w-12 place-items-center rounded-xl ${m.tone}`}><m.icon className="h-6 w-6" /></span>
              <h3 className="mt-6 font-display text-[24px] font-semibold">{m.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{m.body}</p>
              <ul className="mt-6 space-y-2.5 border-t border-line pt-6 text-[14px] text-ink-2">
                {m.points.map((t) => <li key={t} className="flex items-start gap-3"><span className="mt-[9px] h-[3px] w-4 shrink-0 rounded-full bg-gold" />{t}</li>)}
              </ul>
            </motion.article>
          ))}
        </div>
        <motion.div {...reveal} className="mt-6 flex flex-col gap-4 rounded-2xl border border-line bg-white p-7 sm:flex-row sm:items-center sm:p-8">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-navy text-gold"><Bot className="h-6 w-6" /></span>
          <div className="flex-1">
            <h3 className="text-[17px] font-bold">Ask Campus</h3>
            <p className="mt-1 text-[14.5px] text-ink-2">Ask “Is the Registrar available?” or “Who in CSE is available now?” and get an answer from the live data, limited to what your role can see.</p>
          </div>
        </motion.div>
      </section>

      {/* Roles */}
      <section className="border-y border-line bg-white py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <motion.div {...reveal} className="max-w-2xl">
            <p className="eyebrow">Who it’s for</p>
            <h2 className="mt-3 font-display text-[32px] font-semibold leading-tight sm:text-[40px]">One platform, three ways in</h2>
          </motion.div>
          <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {ROLES.map((r, i) => (
              <motion.div key={r.who} {...reveal} transition={{ ...reveal.transition, delay: i * 0.08 }}>
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-full border border-line text-navy"><r.icon className="h-5 w-5" /></span>
                  <span className="font-display text-[15px] font-semibold text-gold">0{i + 1}</span>
                </div>
                <h3 className="mt-5 text-[19px] font-bold">For {r.who.toLowerCase()}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">{r.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing band with campus photograph */}
      <section className="relative isolate overflow-hidden">
        <img src="/images/campus-aerial.jpg" alt="" className="absolute inset-0 -z-20 h-full w-full scale-110 object-cover blur-[3px]" />
        <div className="absolute inset-0 -z-10 bg-navy/85" />
        <motion.div {...reveal} className="mx-auto flex max-w-5xl flex-col items-center px-4 py-20 text-center sm:px-6">
          <h2 className="font-display text-[30px] font-semibold leading-tight text-white sm:text-[40px]">Stop walking to empty cabins.</h2>
          <p className="mt-4 max-w-xl text-[15.5px] text-white/75">Create an account with your roll number or employee ID. No activation codes, no waiting for approval.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/register" className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-[15px] font-semibold text-navy transition hover:bg-[#d2a84a]">Get started <ArrowRight className="h-4 w-4" /></Link>
            <Link to="/help" className="rounded-full border border-white/30 px-6 py-3 text-[15px] font-semibold text-white transition hover:border-white hover:bg-white/10">How it works</Link>
          </div>
          <p className="mt-8 text-[12px] text-white/50">Final-year B.Tech IT project at Aditya University, Surampalem. Not an official university service.</p>
        </motion.div>
      </section>
    </div>
  );
}
