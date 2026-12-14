// Run with: deno test supabase/functions/_shared
import assert from 'node:assert/strict';
import {
  medsStatus, normalize, weekDays, weekStart, weekTags, treatment, pivotPick, offTrack, merge3, mergeDocs,
  hardStretch, coachLine, addDays, entries, addEntry, removeEntry, updateEntry, weekByTag, essentialsWeek,
  proteinStatus, suppsStatus, activities, activityById, workoutFor, hungryTags, weekForOthers,
  books, readingNow, bookSessions, bookLabel, exercises, exerciseById, exercisesFor, exerciseDays,
  DEFAULT_EXERCISES, EXERCISE_TYPES, BACK_ROUTINE,
} from './you2-core.js';

const WED = '2026-12-02'; // a Wednesday
const MON = '2026-11-30';
const THU = '2026-12-03';
const SAT = '2026-12-05';
const tag = (doc, today, t) => weekTags(doc, today).find((x) => x.tag === t);
const tr = (doc, today, id) => treatment(doc, today).find((x) => x.id === id);

Deno.test('weeks run Monday to Sunday', () => {
  assert.equal(weekStart(WED), MON);
  assert.equal(weekStart('2026-12-06'), MON); // Sunday
  assert.deepEqual(weekDays(WED), ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06']);
});

Deno.test('one activity feeds several tags, and a tag counts once a day', () => {
  const doc = normalize({ startDate: '2026-11-01' });
  addEntry(doc, MON, { a: 'run', name: 'Run outside', tags: ['physical', 'mental', 'nature'] });
  addEntry(doc, MON, { a: 'meditate', name: 'Meditation', tags: ['spiritual', 'mental'] });
  addEntry(doc, MON, { a: 'tarot', name: 'Tarot', tags: ['joy', 'spiritual'] });
  assert.equal(tag(doc, WED, 'physical').done, 1);
  assert.equal(tag(doc, WED, 'nature').done, 1);
  assert.equal(tag(doc, WED, 'mental').done, 1); // two Mental things on Monday: one day
  assert.equal(tag(doc, WED, 'spiritual').done, 1);
  assert.equal(tag(doc, WED, 'physical').target, 5);
  assert.equal(tag(doc, WED, 'joy').target, 4);
});

Deno.test('anchors and essentials never feed tags', () => {
  const doc = normalize({ startDate: '2026-11-01', days: { [MON]: { done: { light: 'full', back: 'full', house: 'full', sleep: 'full' }, protein: [{ g: 120 }] } } });
  assert.equal(entries(doc, MON).length, 0);
  assert.ok(weekTags(doc, WED).every((x) => x.done === 0));
  assert.equal(tr(doc, WED, 'back').done, 1);
  assert.equal(proteinStatus(doc, MON), 'full');
});

Deno.test('ticks from before the redesign read as entries, with their notes', () => {
  const doc = normalize({ startDate: '2026-11-01', days: { [WED]: { done: { service: 'full', back: 'full' }, notes: { service: 'Paperwork for Mom' } } } });
  const [e] = entries(doc, WED);
  assert.equal(e.name, 'Purpose & service');
  assert.deepEqual(e.tags, ['spiritual', 'emotional']);
  assert.equal(e.note, 'Paperwork for Mom');
  // Retagging it turns it into a regular entry, note kept.
  updateEntry(doc, WED, e.id, { tags: ['capability', 'emotional', 'spiritual'] });
  const [e2] = entries(doc, WED);
  assert.ok(!e2.legacy);
  assert.equal(e2.note, 'Paperwork for Mom');
  assert.equal(doc.days[WED].done.service, undefined);
  assert.equal(doc.days[WED].done.back, 'full'); // anchors untouched
  removeEntry(doc, WED, e2.id);
  assert.equal(entries(doc, WED).length, 0);
});

Deno.test('the first week only counts the days since you started, rounded', () => {
  const doc = normalize({}); // nothing logged: you start today
  assert.equal(tag(doc, WED, 'physical').target, 4); // 5 x 5/7
  assert.equal(tag(doc, WED, 'joy').target, 3); // 4 x 5/7
  assert.equal(tr(doc, WED, 'back').target, 5);
  assert.equal(tr(doc, WED, 'strength').target, 2); // Thursday and Saturday
  assert.equal(offTrack(doc, WED).off, false);
});

Deno.test('strength is treatment: its target comes from the rotation', () => {
  const doc = normalize({ startDate: '2026-11-01' });
  assert.equal(tr(doc, WED, 'strength').target, 3);
  addEntry(doc, MON, { a: 'strength', name: 'Strength', tags: ['physical'] });
  assert.equal(tr(doc, WED, 'strength').done, 1);
  const mine = normalize({ startDate: '2026-11-01', settings: { rotation: { 6: 'cardio' } } });
  assert.equal(tr(mine, WED, 'strength').target, 2);
  assert.equal(workoutFor(doc, MON).id, 'strength');
});

Deno.test('a tag that can no longer be reached makes the week off track', () => {
  const doc = normalize({ startDate: '2026-11-01' });
  assert.equal(tag(doc, SAT, 'physical').winnable, false); // 0 of 5 with 2 days left
  assert.equal(offTrack(doc, SAT).off, true);
  assert.equal(offTrack(doc, MON).off, false); // never on Monday or Tuesday
});

Deno.test('the Pivot feeds the hungriest tags from your own library', () => {
  const doc = normalize({ startDate: '2026-11-01' });
  // Every day so far fed Physical and Mental; Joy and Nature are empty.
  for (const k of [MON, '2026-12-01']) addEntry(doc, k, { a: 'cardio', name: 'Peloton ride', tags: ['physical', 'mental'] });
  addEntry(doc, MON, { a: 'connect', name: 'Connect', tags: ['emotional', 'spiritual', 'capability'] });
  const p = pivotPick(doc, WED); // a mobility day, so no strength override
  assert.ok(p.first.tags.includes('joy') && p.first.tags.includes('nature')); // garden feeds both
  assert.ok(p.second);
  assert.deepEqual(hungryTags(doc, WED).slice(0, 2).map((x) => x.tag).sort(), ['joy', 'nature']);
});

Deno.test('the Pivot puts strength first on a strength day while it is short', () => {
  const doc = normalize({ startDate: '2026-11-01' });
  assert.equal(pivotPick(doc, THU).first.a, 'strength');
  addEntry(doc, THU, { a: 'strength', name: 'Strength', tags: ['physical'] });
  assert.notEqual(pivotPick(doc, THU).first.a, 'strength');
});

Deno.test('active projects are Pivot options for Capability', () => {
  const doc = normalize({ startDate: '2026-11-01', projects: { p1: { name: 'Patch bedroom plaster', kind: 'home', status: 'active', created: '2026-12-01' } },
    settings: { tagTargets: { physical: 1, mental: 1, emotional: 1, spiritual: 1, joy: 1, nature: 1, capability: 4 } } });
  for (const t of ['physical', 'mental', 'emotional', 'spiritual', 'joy', 'nature']) addEntry(doc, MON, { name: t, tags: [t] });
  const p = pivotPick(doc, '2026-12-04');
  assert.equal(p.first.kind, 'project');
  assert.equal(p.first.name, 'Patch bedroom plaster');
});

Deno.test('the library is yours: rename, retag, remove, add', () => {
  const doc = normalize({ activities: { oud: { tags: ['joy', 'mental', 'spiritual'] }, tarot: { removed: true }, x1: { name: 'Pottery', tags: ['joy'] } } });
  assert.deepEqual(activityById(doc, 'oud').tags, ['joy', 'mental', 'spiritual']);
  assert.ok(!activities(doc).some((a) => a.id === 'tarot'));
  assert.ok(activities(doc).some((a) => a.name === 'Pottery'));
});

Deno.test('protein and supplements tick themselves', () => {
  const doc = normalize({ days: { [WED]: { protein: [{ g: 60 }, { g: 40 }], supps: { B12: true } } } });
  assert.equal(proteinStatus(doc, WED), 'min'); // 100 of 110
  assert.equal(suppsStatus(doc, WED), null); // 1 of 6
  doc.days[WED].protein.push({ g: 10 });
  assert.equal(proteinStatus(doc, WED), 'full');
  assert.equal(essentialsWeek(doc, WED).protein, 1);
});

Deno.test('a hard stretch turns the coach gentle', () => {
  const days = {};
  for (let i = 0; i < 5; i++) days[addDays(WED, -i)] = { checkin: { mood: 2 } };
  const doc = normalize({ days });
  assert.ok(hardStretch(doc, WED));
  assert.match(coachLine(doc, WED, '18:00'), /Challenge mode is off/);
});

Deno.test('the coach names the tags that went hungry', () => {
  const doc = normalize({ startDate: '2026-11-01' });
  for (const t of ['physical', 'mental', 'emotional', 'spiritual', 'capability']) addEntry(doc, MON, { name: t, tags: [t] });
  assert.match(coachLine(doc, '2026-12-04', '12:00'), /^Joy and Nature haven't been fed this week/);
});

Deno.test('merge keeps entries from both devices', () => {
  const base = { days: { [WED]: { done: { back: 'full' } } } };
  const local = { days: { [WED]: { done: { back: 'full' }, log: { a1: { name: 'Oud', tags: ['joy'] } } } } };
  const remote = { days: { [WED]: { done: { back: 'full' }, log: { b2: { name: 'Walk', tags: ['nature'] } }, checkin: { mood: 4 } } } };
  const m = merge3(base, local, remote);
  assert.deepEqual(Object.keys(m.days[WED].log).sort(), ['a1', 'b2']);
  assert.equal(m.days[WED].checkin.mood, 4);
});

Deno.test('merge honours a deletion on one side', () => {
  const base = { days: { [WED]: { done: { back: 'full' } } } };
  const local = { days: { [WED]: { done: {} } } };
  const remote = structuredClone(base);
  assert.deepEqual(mergeDocs(base, local, remote).days[WED].done, {});
});

Deno.test('meds are a checklist of their own, and a treatment record', () => {
  const doc = normalize({ startDate: '2026-11-01', settings: { meds: ['A', 'B', 'C'] }, days: { [WED]: { meds: { A: true, C: true } } } });
  assert.deepEqual(medsStatus(doc, WED), { taken: 2, total: 3, all: false });
  doc.days[WED].meds.B = true;
  assert.equal(medsStatus(doc, WED).all, true);
  assert.equal(tr(doc, WED, 'meds').done, 1);
  assert.equal(tr(normalize({}), WED, 'meds'), undefined); // no meds listed
});

Deno.test('the week lists what you did by tag, in your words', () => {
  const doc = normalize({ startDate: '2026-11-01', days: {
    [MON]: { done: { service: 'full' }, notes: { service: "Paperwork for Mom's insurance" } },
  } });
  addEntry(doc, WED, { a: 'run', name: 'Run outside', tags: ['physical', 'nature'], note: 'Frost on the trail' });
  const w = weekByTag(doc, WED);
  assert.deepEqual(w.map((x) => x.tag), ['physical', 'emotional', 'spiritual', 'nature']);
  assert.equal(w.find((x) => x.tag === 'nature').entries[0].note, 'Frost on the trail');
  assert.equal(w.find((x) => x.tag === 'spiritual').entries[0].note, "Paperwork for Mom's insurance");
  assert.equal(weekByTag(doc, '2026-11-29').length, 0); // last week had nothing
});

Deno.test('things done for someone else are counted on their own', () => {
  const doc = normalize({ startDate: '2026-11-01', days: { [MON]: { done: { service: 'full' }, notes: { service: 'Paperwork for Mom' } } } });
  addEntry(doc, WED, { name: 'Helped the neighbor move a couch', tags: ['physical', 'emotional'], forOthers: true });
  addEntry(doc, WED, { a: 'oud', name: 'Oud', tags: ['joy', 'mental'] });
  const o = weekForOthers(doc, WED);
  assert.equal(o.entries.length, 2); // service is for others by default, old ticks included
  assert.equal(o.days, 2);
  assert.deepEqual(o.entries.map((e) => e.name), ['Purpose & service', 'Helped the neighbor move a couch']);
});

Deno.test('books and podcasts keep their sessions and what you learned', () => {
  const doc = normalize({ startDate: '2026-11-01', books: {
    b1: { name: 'Outlive', kind: 'book', status: 'reading', created: '2026-11-20' },
    b2: { name: 'Huberman Lab', kind: 'podcast', status: 'next', created: '2026-11-21' },
    b3: { name: 'Old one', removed: true },
  } });
  assert.deepEqual(books(doc).map((b) => b.name), ['Outlive', 'Huberman Lab']);
  assert.deepEqual(readingNow(doc).map((b) => b.id), ['b1']);
  assert.equal(bookLabel(books(doc)[1]), 'Podcast: Huberman Lab');
  addEntry(doc, WED, { book: 'b1', name: 'Book: Outlive', tags: ['mental'], note: 'Zone 2 is the base' });
  addEntry(doc, MON, { book: 'b1', name: 'Book: Outlive', tags: ['mental'] });
  const ss = bookSessions(doc, 'b1');
  assert.deepEqual(ss.map((e) => e.k), [MON, WED]);
  assert.equal(ss[1].note, 'Zone 2 is the base');
  assert.equal(tag(doc, WED, 'mental').done, 2);
});

Deno.test('a book you are reading is a Pivot option for Mental', () => {
  const doc = normalize({ startDate: '2026-11-01', books: { b1: { name: 'Outlive', status: 'reading' } },
    activities: Object.fromEntries(['learn', 'meditate', 'nsdr', 'run', 'oud', 'hobby'].map((id) => [id, { removed: true }])),
    settings: { tagTargets: { physical: 1, mental: 4, emotional: 1, spiritual: 1, joy: 1, nature: 1, capability: 1 } } });
  for (const t of ['physical', 'emotional', 'spiritual', 'joy', 'nature', 'capability']) addEntry(doc, MON, { name: t, tags: [t] });
  const p = pivotPick(doc, '2026-12-04');
  assert.equal(p.first.kind, 'book');
  assert.equal(p.first.name, 'Book: Outlive');
});

Deno.test('every exercise has a type, how, why and a link', () => {
  assert.ok(DEFAULT_EXERCISES.length >= 30);
  assert.equal(new Set(DEFAULT_EXERCISES.map((x) => x.id)).size, DEFAULT_EXERCISES.length);
  for (const x of DEFAULT_EXERCISES) {
    assert.ok(EXERCISE_TYPES[x.type], x.id);
    assert.ok(x.how.length > 40 && x.why.length > 40, x.id);
    assert.match(x.link, /^https:\/\//, x.id);
  }
  for (const id of BACK_ROUTINE) assert.ok(exerciseById(normalize({}), id), id);
});

Deno.test('workouts offer their exercises, and ticks are remembered', () => {
  const doc = normalize({ exercises: { 'bird-dog': { removed: true }, x1: { name: 'Kettlebell swing', type: 'strength' } } });
  const str = exercisesFor(doc, 'strength');
  assert.ok(str.every((x) => ['strength', 'core'].includes(x.type)));
  assert.ok(str.some((x) => x.name === 'Kettlebell swing'));
  assert.ok(!exercises(doc).some((x) => x.id === 'bird-dog'));
  assert.ok(exercisesFor(doc, 'cardio').every((x) => x.type === 'cardio'));
  assert.equal(exercisesFor(doc, 'oud').length, 0);
  const id = addEntry(doc, MON, { a: 'strength', name: 'Strength', tags: ['physical'] });
  updateEntry(doc, MON, id, { ex: ['goblet-squat', 'row'] });
  addEntry(doc, WED, { a: 'strength', name: 'Strength', tags: ['physical'], ex: ['goblet-squat'] });
  assert.deepEqual(exerciseDays(doc, 'goblet-squat'), [WED, MON]);
  assert.deepEqual(exerciseDays(doc, 'row'), [MON]);
});

Deno.test('the protein buttons are yours to change, starting from the defaults', () => {
  const doc = normalize({});
  assert.deepEqual(doc.settings.proteinFoods.find((f) => f.name === 'Huel Protein'), { name: 'Huel Protein', g: 35 });
  doc.settings.proteinFoods[0].g = 99; // a copy: the defaults stay as they were
  assert.notEqual(normalize({}).settings.proteinFoods[0].g, 99);
  const mine = normalize({ settings: { proteinFoods: [{ name: 'Huel bar', g: 20 }] } });
  assert.deepEqual(mine.settings.proteinFoods, [{ name: 'Huel bar', g: 20 }]);
});
