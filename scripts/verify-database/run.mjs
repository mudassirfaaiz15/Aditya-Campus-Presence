// Campus Presence — live database authorization & realtime verification.
// Uses the demo accounts from .demo-credentials.local.json (gitignored). Only touches fictional demo data.
//   npm run test:db
import { readCreds, signIn } from '../provision-demo/provision.mjs';

const creds = readCreds();
let pass = 0, fail = 0;
const check = (name, ok, extra = '') => { ok ? pass++ : fail++; console.log(`${ok ? '✓' : '✗'} ${name}${extra ? ` — ${extra}` : ''}`); };
const facultyId = async (c, key) => (await c.from('faculty_profiles').select('id').eq('external_key', key).single()).data.id;

const [student, official, official2, operator, placement] = await Promise.all(['student', 'official', 'official2', 'operator', 'placement'].map((k) => signIn(creds, k)));
const ananya = await facultyId(student, 'demo:ananya-rao');
const kiran = await facultyId(student, 'demo:kiran-varma');
const lakshmi = await facultyId(student, 'demo:lakshmi-devi');

// --- Directory visibility
const dir = await student.from('faculty_directory').select('id', { count: 'exact', head: true });
check('student can read faculty directory', !dir.error && dir.count > 400, `${dir.count} profiles`);
const seniors = await student.from('faculty_directory').select('display_name').eq('is_senior_official', true);
for (const n of ['Dr. M Sreenivasa Reddy', 'Dr. M.B. Srinivas', 'Dr. S Rama Sree', 'Dr. A Ramesh', 'Dr. G Suresh', 'Dr. M V Rajesh']) {
  const hits = seniors.data.filter((s) => s.display_name === n);
  check(`mandatory official "${n}" present exactly once among seniors`, hits.length === 1, hits.map((h) => h.display_name).join(', '));
}

// --- Status authorization
let r = await student.rpc('publish_faculty_status', { p_faculty_id: ananya, p_status: 'available' });
check('student cannot publish faculty status', !!r.error);
r = await official.rpc('publish_faculty_status', { p_faculty_id: kiran, p_status: 'available' });
check('official cannot update another official', !!r.error);
r = await operator.rpc('publish_faculty_status', { p_faculty_id: lakshmi, p_status: 'available' });
check('operator cannot update unassigned official', !!r.error);
const direct = await official.from('faculty_current_status').update({ status: 'available' }).eq('faculty_id', ananya).select();
check('direct table writes to canonical status are blocked', !!direct.error || direct.data.length === 0);

// --- Cross-account realtime sync: official publishes, student receives
const received = new Promise((resolve) => {
  const ch = student.channel('verify-sync').on('postgres_changes', { event: '*', schema: 'public', table: 'faculty_current_status' }, (p) => { if (p.new?.faculty_id === ananya) resolve({ p, ch }); }).subscribe(async (s) => {
    if (s !== 'SUBSCRIBED') return;
    await new Promise((x) => setTimeout(x, 2000));
    const res = await official.rpc('publish_faculty_status', { p_faculty_id: ananya, p_status: 'in_meeting', p_note: 'Verification run' });
    check('official publishes own status', !res.error, res.error?.message);
  });
});
const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 15000));
const got = await Promise.race([received, timeout]);
check('student receives status change via realtime', got?.p?.new?.status === 'in_meeting');
if (got) await student.removeChannel(got.ch);
const seen = await official2.from('faculty_directory').select('effective_status').eq('id', ananya).single();
check('second account reads same canonical status', seen.data?.effective_status === 'in_meeting');
r = await operator.rpc('publish_faculty_status', { p_faculty_id: ananya, p_status: 'available' });
check('assigned operator can update official', !r.error, r.error?.message);
const after = await student.from('faculty_directory').select('effective_status').eq('id', ananya).single();
check('student sees operator update', after.data?.effective_status === 'available');

// --- Placement data protection
const progS = await student.from('placement_programs').select('id');
check('student cannot read placement programs', !progS.error && progS.data.length === 0);
const rosterS = await student.from('program_roster_entries').select('id,phone').limit(1);
check('student cannot read roster / contacts', !rosterS.error && rosterS.data.length === 0);
const rosterO = await official2.from('program_roster_entries').select('id').limit(1);
check('non-placement official cannot read roster', !rosterO.error && rosterO.data.length === 0);
const progP = await placement.from('program_overview').select('id,title,student_count');
check('placement faculty can read their programs', !progP.error && progP.data.length >= 3, progP.data?.map((p) => `${p.title} (${p.student_count})`).join('; '));
const sess = await placement.from('session_attendance_summary').select('*').order('session_date', { ascending: false }).limit(1).single();
check('session summary counts are consistent', sess.data && sess.data.expected === sess.data.present + sess.data.absent + sess.data.unmarked, JSON.stringify(sess.data && { expected: sess.data.expected, present: sess.data.present, absent: sess.data.absent, unmarked: sess.data.unmarked }));
r = await student.rpc('mark_attendance', { p_session_id: sess.data.session_id, p_row_ids: [crypto.randomUUID()], p_status: 'present' });
check('student cannot mark attendance', !!r.error);
const admin = await student.rpc('admin_list_users', {});
check('student cannot call admin functions', !!admin.error);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
