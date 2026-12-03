// Run with: deno test supabase/functions/_shared
import assert from 'node:assert/strict';
import {
  medsStatus, normalize, weekDays, weekStart, weekStats, pivotPick, offTrack, status, merge3, mergeDocs,
  hardStretch, morningSteps, coachLine, addDays, weekNotes,
} from './you2-core.js';

const WED = '2026-12-02'; // a Wednesday
const MON = '2026-11-30';

Deno.test('weeks run Monday to Sunday', () => {
  assert.equal(weekStart(WED), MON);
  assert.equal(weekStart('2026-12-06'), MON); // Sunday
  assert.deepEqual(weekDays(WED), ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06']);
});

Deno.test('minimum versions count toward the weekly target', () => {
  const doc = normalize({ days: { [MON]: { done: { strength: 'min' } }, '2026-12-01': { done: { strength: 'full' } } } });
  const s = weekStats(doc, WED).find((x) => x.p.id === 'strength');
  assert.equal(s.done, 2);
  assert.equal(s.need, 1);
  assert.equal(s.left, 5);
  assert.ok(s.winnable);
});

Deno.test('the first week only counts the days since you started', () => {
  const doc = normalize({}); // nothing logged: you start today
  const back = weekStats(doc, WED).find((x) => x.p.id === 'back');
  assert.equal(back.target, 5); // Wednesday to Sunday
  assert.equal(offTrack(doc, WED).off, false);
  assert.equal(weekStats(doc, WED).find((x) => x.p.id === 'service').target, 1);
});

Deno.test('workout targets come from the rotation, and short weeks round to the nearest day', () => {
  const t = (doc, id) => weekStats(doc, WED).find((x) => x.p.id === id).target;
  // A full week: 3 strength, 2 cardio, 2 mobility, as the rotation schedules them.
  const full = normalize({ startDate: '2026-11-01' });
  assert.deepEqual(['strength', 'cardio', 'mobility'].map((id) => t(full, id)), [3, 2, 2]);
  // Starting Wednesday: mobility Wed, strength Thu, cardio Fri, strength Sat, mobility Sun.
  const short = normalize({});
  assert.deepEqual(['strength', 'cardio', 'mobility'].map((id) => t(short, id)), [2, 1, 2]);
  assert.equal(t(short, 'move'), 4); // walks: 5 a week x 5/7, rounded
  // Change the rotation and the targets follow.
  const mine = normalize({ startDate: '2026-11-01', settings: { rotation: { 0: 'cardio' } } });
  assert.deepEqual(['cardio', 'mobility'].map((id) => t(mine, id)), [3, 1]);
});

Deno.test('a target that can no longer be reached is flagged, and the week is off track', () => {
  const doc = normalize({ startDate: '2026-11-01' });
  const sat = '2026-12-05';
  const back = weekStats(doc, sat).find((x) => x.p.id === 'back'); // 7 a week, none done by Saturday
  assert.equal(back.winnable, false);
  assert.equal(offTrack(doc, sat).off, true);
  assert.equal(offTrack(doc, MON).off, false); // never on Monday or Tuesday
});

Deno.test('the Pivot picks the most urgent open evening practice, never one done today', () => {
  const doc = normalize({ startDate: '2026-11-01', days: { [WED]: { done: { strength: 'full' } } } });
  // Saturday: strength 1/3 with 2 days left is still reachable; cardio 0/2 is not.
  assert.equal(pivotPick(doc, '2026-12-05').p.id, 'strength');
  const doc2 = normalize({ startDate: '2026-11-01', days: { '2026-12-05': { done: { strength: 'full' } } } });
  assert.notEqual(pivotPick(doc2, '2026-12-05').p.id, 'strength');
  // Tuesday, nothing done: everything is reachable, and physical leads.
  assert.equal(pivotPick(normalize({}), '2026-12-01').p.domain, 'physical');
});

Deno.test('protein and supplements tick themselves', () => {
  const doc = normalize({ days: { [WED]: { protein: [{ g: 60 }, { g: 40 }], supps: { B12: true } } } });
  const p = (id) => weekStats(doc, WED).find((x) => x.p.id === id).p;
  assert.equal(status(doc, WED, p('protein')), 'min'); // 100 of 110
  assert.equal(status(doc, WED, p('supps')), null); // 1 of 6
  doc.days[WED].protein.push({ g: 10 });
  assert.equal(status(doc, WED, p('protein')), 'full');
});

Deno.test('the morning workout block rotates by weekday', () => {
  const doc = normalize({});
  assert.deepEqual(morningSteps(doc, MON).map((p) => p.id), ['light', 'back', 'strength', 'meditate', 'journal']);
  assert.equal(morningSteps(doc, '2026-12-01')[2].id, 'cardio');
});

Deno.test('a hard stretch turns the coach gentle', () => {
  const days = {};
  for (let i = 0; i < 5; i++) days[addDays(WED, -i)] = { checkin: { mood: 2 } };
  const doc = normalize({ days });
  assert.ok(hardStretch(doc, WED));
  assert.match(coachLine(doc, WED, '18:00'), /Challenge mode is off/);
});

Deno.test('merge keeps changes from both devices, field by field', () => {
  const base = { days: { [WED]: { done: { back: 'full' } } } };
  const local = { days: { [WED]: { done: { back: 'full', strength: 'min' } } } };
  const remote = { days: { [WED]: { done: { back: 'full' }, checkin: { mood: 4 } } } };
  const m = merge3(base, local, remote);
  assert.deepEqual(m.days[WED], { done: { back: 'full', strength: 'min' }, checkin: { mood: 4 } });
});

Deno.test('merge honours a deletion on one side', () => {
  const base = { days: { [WED]: { done: { back: 'full' } } } };
  const local = { days: { [WED]: { done: {} } } };
  const remote = structuredClone(base);
  assert.deepEqual(mergeDocs(base, local, remote).days[WED].done, {});
});

Deno.test('meds are a checklist of their own, outside the weekly targets', () => {
  const doc = normalize({ settings: { meds: ['A', 'B', 'C'] }, days: { [WED]: { meds: { A: true, C: true } } } });
  assert.deepEqual(medsStatus(doc, WED), { taken: 2, total: 3, all: false });
  doc.days[WED].meds.B = true;
  assert.equal(medsStatus(doc, WED).all, true);
  assert.ok(!weekStats(doc, WED).some((x) => x.p.id === 'meds'));
  assert.deepEqual(medsStatus(normalize({}), WED), { taken: 0, total: 0, all: false });
});

Deno.test('the week lists what you did, with your notes', () => {
  const doc = normalize({ startDate: '2026-11-01', days: {
    [MON]: { done: { service: 'full' }, notes: { service: "Paperwork for Mom's insurance" } },
    '2026-12-01': { done: { connect: 'min', strength: 'full' } },
    [WED]: { notes: { nature: 'Walked the dog by the creek' } }, // a note without the tick still shows
  } });
  const w = weekNotes(doc, WED);
  assert.deepEqual(w.map((x) => x.p.id), ['connect', 'nature', 'service']);
  assert.equal(w.find((x) => x.p.id === 'service').entries[0].note, "Paperwork for Mom's insurance");
  assert.equal(w.find((x) => x.p.id === 'connect').entries[0].status, 'min');
  assert.equal(weekNotes(doc, '2026-11-29').length, 0); // last week had nothing
});
