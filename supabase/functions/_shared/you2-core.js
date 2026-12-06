// You2's shared logic: the anchors, the activity library, tags and weekly targets, the
// Pivot pick, the coach's lines and the sync merge. Used by the app (index.html imports
// this file) and by the you2-notify server function, so both always agree on "on track".
// Plain JavaScript with no imports, so it runs in the browser and in Deno as is.
//
// The model, in three layers:
//   1. Daily essentials: meds, supplements, protein, sleep. Upkeep, kept apart from scoring.
//   2. Anchors: morning light and back & core (plus the house reset and the check-in).
//   3. The life: activities you log, each tagged with what it fed. The week counts the
//      days each tag was fed, so one run outside counts for Physical, Mental and Nature,
//      and five Spiritual things on one day are still one Spiritual day.
// Three things keep targets of their own because they are treatment, not choice:
// back & core (daily), strength (from the rotation) and meds.

export const TAGS = {
  physical: { label: 'Physical' },
  mental: { label: 'Mental' },
  emotional: { label: 'Emotional' },
  spiritual: { label: 'Spiritual' },
  joy: { label: 'Joy' },
  nature: { label: 'Nature' },
  capability: { label: 'Capability' },
};
export const TAG_ORDER = ['physical', 'mental', 'emotional', 'spiritual', 'joy', 'nature', 'capability'];
export const DEFAULT_TAG_TARGETS = { physical: 5, mental: 4, emotional: 4, spiritual: 4, joy: 4, nature: 4, capability: 4 };

// Anchors: the fixed points of the day. They don't feed tags; they have their own record.
export const ANCHORS = [
  {
    id: 'light', name: 'Morning light', target: 7, mins: 5,
    full: 'Bright lights on at 5:00, then 10 min outside within an hour of sunrise (the drive to work counts)',
    min: 'Step outside for 2 minutes',
    why: 'Light reaching your eyes early in the day anchors your body clock: it times the morning cortisol rise that wakes you up and sets up sleepiness about 14–16 hours later. Before sunrise (most of the winter), bright indoor light is the best you can do; get outside as soon as it is light. Even overcast daylight is many times brighter than indoor lighting. Source: Huberman Lab, "Using Light (Sunlight, Blue Light & Red Light) to Optimize Health".',
  },
  {
    id: 'back', name: 'Back & core', target: 7, mins: 10,
    full: '10 min: cat-camel ×8, curl-up, side plank, bird-dog (short holds, 3 rounds), hip-flexor stretch',
    min: 'Cat-camel ×10 and one bird-dog each side',
    why: 'Daily, low-load core endurance work and gentle spine mobility are first-line care for everyday low-back pain. Consistency matters far more than intensity: short holds, done daily, build the endurance that keeps the spine stable through the day. The routine is based on Stuart McGill\'s "Big 3". Check it with your doctor or a physical therapist before adding load, especially if your back hurts most days.',
  },
  {
    id: 'house', name: 'Reset the house', target: 5, mins: 30,
    full: '30 min pick-up, laundry included', min: 'One load of laundry, or 10 minutes',
    why: 'Clutter keeps reminding you of unfinished business. A daily 30-minute reset keeps the house from becoming another source of guilt, and it gives the craft table back.',
  },
  {
    id: 'sleep', name: 'In bed on time', target: 5, mins: 0,
    full: 'Lights out by 9:00 pm',
    min: 'In bed by 9:30 pm',
    why: 'Waking at 4:30 means about 8 hours in bed starts at 8:30–9:00 pm. A consistent bedtime matters as much as total hours: it is what makes 4:30 feel possible. Sleep is the base that energy, mood and willpower are built on.',
  },
];
export const MORNING_ANCHORS = ['light', 'back'];

// The activity library. Yours to change under Future self: rename, retag, remove, add.
export const DEFAULT_ACTIVITIES = [
  {
    id: 'strength', name: 'Strength', tags: ['physical'], mins: 30,
    full: '30 min dumbbells + TRX: goblet squat, TRX row, push-up/press, hinge (RDL), carry',
    min: 'One set each: goblet squat, TRX row, push-up',
    why: 'From your 40s on, muscle and strength decline each year unless you train them. Two or three resistance sessions a week preserve strength, bone density, blood-sugar control and everyday energy, and they protect your back. Source: Huberman Lab guest series with Dr. Andy Galpin (the strength & muscle episode).',
  },
  {
    id: 'cardio', name: 'Peloton ride', tags: ['physical'], mins: 30,
    full: '30–45 min Zone 2 ride: steady, nose-breathing, you could hold a conversation',
    min: '10 min easy spin',
    why: 'Zone 2 cardio builds your aerobic base: more and better mitochondria, more energy, better recovery. Cardiorespiratory fitness (VO2 max) is one of the strongest predictors of healthy lifespan. Aim for about 150 minutes a week, and add one harder session once the base is back. Sources: Huberman Lab, "Fitness Toolkit"; Peter Attia, "Outlive".',
  },
  {
    id: 'mobility', name: 'Yoga & mobility', tags: ['physical'], mins: 20,
    full: '20 min yoga or stretching: hips, hamstrings, upper back',
    min: '5 min hip and hamstring stretch',
    why: 'Tight hips and hamstrings pull on the pelvis and add strain to the lower back. Holding gentle static stretches (about 30 seconds, a few times a week) steadily improves range of motion. Source: Huberman Lab, "Improve Flexibility with Research-Supported Stretching Protocols".',
  },
  {
    id: 'move', name: 'Walk', tags: ['physical', 'nature'], mins: 20,
    full: '8,000+ steps, or a 20-min walk (the dog counts)',
    min: '10-min walk outside',
    why: 'Steady low-intensity movement through the day is separate from workouts and matters on its own: it supports blood sugar, mood and back health, and it is the easiest antidote to a sedentary evening.',
  },
  {
    id: 'nature', name: 'Time in nature', tags: ['nature', 'spiritual'], mins: 30,
    full: '30 min outside: trail, park, yard, water', min: '5 min outside, phone in pocket',
    why: 'Time in nature reliably lowers stress and rumination. A study of nearly 20,000 people found that about 120 minutes a week in nature, in any pattern, was linked to better health and wellbeing (White et al., 2019). Bring the dog.',
  },
  {
    id: 'meditate', name: 'Meditation', tags: ['spiritual', 'mental'], mins: 10,
    full: '10–15 min meditation', min: '3 slow breaths, eyes closed',
    why: 'Even short daily meditation (13 minutes a day for 8 weeks in one study) improved attention, mood and emotional regulation. It trains you to notice a thought or urge (the couch, the phone) without automatically acting on it. Sources: Basso et al., 2019; Huberman Lab, "How Meditation Works & Science-Based Effective Meditations".',
  },
  {
    id: 'nsdr', name: 'Yoga Nidra / NSDR', tags: ['spiritual', 'mental'], mins: 20,
    full: '20 min Yoga Nidra', min: '10 min NSDR',
    why: 'Non-sleep deep rest (Yoga Nidra) restores mental energy without sleep. One study measured a large rise in dopamine in the striatum during Yoga Nidra. It is an ideal way to change gear between work and evening: recovery, not one more task. Source: Kjaer et al., 2002; Huberman Lab, "NSDR" episodes.',
  },
  {
    id: 'journal', name: 'Journal & self-kindness', tags: ['emotional'], mins: 5,
    full: '5 min: today\'s intention, one gratitude, one kind thing you would say to a friend in your place',
    min: 'One honest sentence',
    why: 'Self-compassion is not letting yourself off the hook. Research by Kristin Neff and others finds that treating setbacks with kindness increases motivation to improve, while harsh self-criticism predicts avoidance (the couch). Shifting from shame to self-respect is a skill you practise like any other.',
  },
  {
    id: 'connect', name: 'Connect with someone', tags: ['emotional'], mins: 30,
    full: 'A real conversation: call, coffee, dinner, a walk together (log it in Circle)',
    min: 'Send one thoughtful message',
    why: 'The quality of your relationships is the strongest predictor of long-term happiness and health found in the 80-year Harvard Study of Adult Development. Connection takes effort when you are depleted, and that is when it helps most.',
  },
  {
    id: 'service', name: 'Purpose & service', tags: ['spiritual', 'emotional'], mins: 60, forOthers: true,
    full: 'Something for someone else or a cause you care about', min: 'One deliberate act of kindness',
    why: 'Doing things for others is one of the most reliable ways to lift your own mood and sense of meaning, and it gets attention off yourself and onto something larger.',
  },
  {
    id: 'learn', name: 'Learn something', tags: ['mental'], mins: 30,
    full: '30 min reading, a course or a deep podcast on something you are curious about',
    min: 'Read 5 pages',
    why: 'Curiosity is self-reinforcing: deliberately learning something you care about restores the sense of agency that stress and overload wear down, in a way passive scrolling cannot.',
  },
  {
    id: 'hobby', name: 'Skill & hobby time', tags: ['joy', 'mental'], mins: 45,
    full: '45 min crafting, 3D printing or a new skill',
    min: '15 min: clear one corner of the craft table',
    why: 'Making things with your hands means focused, rewarding effort with something to show for it. That is the opposite of a day of constant context switching, and it rebuilds the identity of someone with interests of their own.',
  },
  {
    id: 'phone', name: 'Screens with intent', tags: ['mental'], mins: 0,
    full: 'No TikTok or short video after 5:30 pm',
    min: 'Phone out of reach for the first hour home',
    why: 'Short-form video delivers fast, unpredictable rewards that make everything else feel like effort by comparison. After a depleting day the brain defaults to the easiest reward. Making that reward harder to reach is far more reliable than willpower. Source: Huberman Lab with Dr. Anna Lembke, "Understanding & Treating Addiction".',
  },
  {
    id: 'run', name: 'Run outside', tags: ['physical', 'mental', 'nature'], mins: 25,
    full: '25–40 min easy run outside', min: '10 min jog-walk outside',
    why: 'Running outdoors combines aerobic training with daylight and green space: three inputs in one session. Keep most runs easy (you could talk) and build slowly; joints adapt more slowly than lungs.',
  },
  {
    id: 'oud', name: 'Oud', tags: ['joy', 'mental'], mins: 30,
    full: '30 min: scales, then a piece you are learning', min: '10 min: tune up and play one scale',
    why: 'Learning an instrument is focused, effortful practice with mistakes built in: the conditions under which the brain learns best. Playing for pleasure counts as much as practice with a goal.',
  },
  {
    id: 'cook', name: 'Cook something new', tags: ['joy'], mins: 45,
    full: 'Cook a new dish start to finish', min: 'Try one new technique or ingredient',
    why: 'Cooking for pleasure is making something with your hands that you get to share. Batch-cooking for the week is fuel, not this.',
  },
  {
    id: 'bake', name: 'Bake', tags: ['joy'], mins: 60,
    full: 'Bake something from start to finish', min: 'Feed the starter, or mix a dough',
    why: 'Baking rewards patience and precision with something you can taste and give away.',
  },
  {
    id: 'garden', name: 'Garden', tags: ['joy', 'nature', 'physical'], mins: 30,
    full: '30 min in the garden, or planning the layout and starting seeds in winter', min: '10 min: check the seedlings, sketch one bed',
    why: 'Gardening is light physical work, outdoors, with a long horizon: you plant now for a season you will see later.',
  },
  {
    id: 'tarot', name: 'Tarot', tags: ['joy', 'spiritual'], mins: 20,
    full: 'A reading and a few lines on what it brought up', min: 'Draw one card and sit with it',
    why: 'A reflective practice with a structure: a prompt to look at a question from an angle you would not choose on your own.',
  },
];

// The Morning Hour suggests a workout by weekday. Strength's weekly target comes from it.
export const DEFAULT_ROTATION = { 1: 'strength', 2: 'cardio', 3: 'mobility', 4: 'strength', 5: 'cardio', 6: 'strength', 0: 'mobility' };

export const DEFAULT_SUPPLEMENTS = ['B12', 'Vitamin D3', 'Omega-3 (algae)', 'Creatine', 'Iodine', 'Calcium'];
export const PROTEIN_FOODS = [
  { name: 'Tofu, ½ block', g: 20 }, { name: 'Tempeh, 100 g', g: 20 }, { name: 'Seitan, 85 g', g: 21 },
  { name: 'Lentils, 1 cup', g: 18 }, { name: 'Beans, 1 cup', g: 15 }, { name: 'Edamame, 1 cup', g: 17 },
  { name: 'Soy milk, 1 cup', g: 8 }, { name: 'Protein shake', g: 25 }, { name: 'Peanut butter, 2 tbsp', g: 7 },
];

// Your vision lives only in your own data (never in this public code): you write it once
// under Future self, and the coach quotes it back to you.
export const DEFAULT_VISION = { day: '', why: '' };

export const DEFAULT_SETTINGS = {
  morningTime: '05:00', pivotTime: '17:30', checkinTime: '20:30',
  proteinTarget: 110, supplements: DEFAULT_SUPPLEMENTS, rotation: DEFAULT_ROTATION,
  tagTargets: DEFAULT_TAG_TARGETS,
  // Meds: names live only in your own data. A daily checklist, apart from supplements and
  // weekly targets; one reminder at medsTime if any aren't ticked.
  meds: [], medsTime: '09:00',
};
export const PROJECT_KINDS = { home: 'Home', learning: 'Learning' };

// ---------- Dates (local calendar days as "YYYY-MM-DD"; weeks run Monday to Sunday) ----------
const pad = (n) => String(n).padStart(2, '0');
export const dateKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export function parseKey(k) { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); }
export function addDays(k, n) { const d = parseKey(k); d.setDate(d.getDate() + n); return dateKey(d); }
export const weekday = (k) => parseKey(k).getDay(); // 0 Sunday … 6 Saturday
export function weekStart(k) { return addDays(k, -((weekday(k) + 6) % 7)); }
export function weekDays(k) { const s = weekStart(k); return Array.from({ length: 7 }, (_, i) => addDays(s, i)); }

// ---------- The document ----------
const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);

export function normalize(raw) {
  const d = isObj(raw) ? structuredClone(raw) : {};
  d.version = 2;
  d.vision = { ...DEFAULT_VISION, ...(isObj(d.vision) ? d.vision : {}) };
  d.settings = { ...DEFAULT_SETTINGS, ...(isObj(d.settings) ? d.settings : {}) };
  d.settings.rotation = { ...DEFAULT_ROTATION, ...(isObj(d.settings.rotation) ? d.settings.rotation : {}) };
  d.settings.tagTargets = { ...DEFAULT_TAG_TARGETS, ...(isObj(d.settings.tagTargets) ? d.settings.tagTargets : {}) };
  if (!Array.isArray(d.settings.supplements)) d.settings.supplements = [...DEFAULT_SUPPLEMENTS];
  if (!Array.isArray(d.settings.meds)) d.settings.meds = [];
  // Kept by id (not as lists) so two devices' edits merge cleanly. Only what you change
  // is stored; the rest comes from the defaults above.
  d.activities = isObj(d.activities) ? d.activities : {};
  d.projects = isObj(d.projects) ? d.projects : {};
  d.practices = isObj(d.practices) ? d.practices : {}; // version 1's settings, kept for history
  d.days = isObj(d.days) ? d.days : {};
  return d;
}

// A short random id for log entries, activities and projects.
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// ---------- The library ----------
export function activities(doc) {
  const out = DEFAULT_ACTIVITIES.map((a, i) => ({ order: i, ...a, ...(doc.activities[a.id] || {}) }));
  for (const [id, a] of Object.entries(doc.activities)) {
    if (!DEFAULT_ACTIVITIES.some((x) => x.id === id) && isObj(a) && a.name) out.push({ order: 100, tags: [], ...a, id });
  }
  return out.filter((a) => !a.removed).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}
export const activityById = (doc, id) => {
  const base = DEFAULT_ACTIVITIES.find((a) => a.id === id);
  const mine = doc.activities[id];
  return base ? { ...base, ...(mine || {}) } : isObj(mine) && mine.name ? { tags: [], ...mine, id } : null;
};
export const anchorById = (id) => ANCHORS.find((a) => a.id === id);

export function projects(doc) {
  return Object.entries(doc.projects).filter(([, p]) => isObj(p) && p.name && !p.removed)
    .map(([id, p]) => ({ status: 'waiting', kind: 'home', ...p, id }))
    .sort((a, b) => (a.created || '').localeCompare(b.created || ''));
}
export const activeProjects = (doc) => projects(doc).filter((p) => p.status === 'active');

// ---------- A day ----------
export function day(doc, k) { return doc.days[k] || {}; }
export function medsStatus(doc, k) {
  const list = doc.settings.meds || [], d = day(doc, k);
  const taken = list.filter((m) => d.meds?.[m]).length;
  return { taken, total: list.length, all: list.length > 0 && taken === list.length };
}
export const proteinTotal = (doc, k) => (day(doc, k).protein || []).reduce((s, e) => s + (Number(e.g) || 0), 0);
export function proteinStatus(doc, k) {
  const t = proteinTotal(doc, k), target = Number(doc.settings.proteinTarget) || 0;
  return target && t >= target ? 'full' : target && t >= target - 15 ? 'min' : null;
}
export function suppsStatus(doc, k) {
  const list = doc.settings.supplements || [], got = list.filter((s) => day(doc, k).supps?.[s]).length;
  return list.length && got === list.length ? 'full' : got >= Math.ceil(list.length / 2) && got > 0 ? 'min' : null;
}
// An anchor (or sleep): 'full', 'min' or null.
export const anchorStatus = (doc, k, id) => day(doc, k).done?.[id] || null;

// Everything you logged on a day. Entries are stored by id; ticks from before the redesign
// (version 1 kept done[practice] and notes[practice]) show up as entries too, read as is.
const LEGACY = 'legacy-';
export function entries(doc, k) {
  const d = day(doc, k), out = [];
  for (const [id, e] of Object.entries(d.log || {})) if (isObj(e)) out.push({ tags: [], ...e, id });
  for (const [aid, v] of Object.entries(d.done || {})) {
    if (!v || anchorById(aid)) continue;
    const a = activityById(doc, aid);
    if (!a) continue;
    out.push({ id: LEGACY + aid, a: aid, name: a.name, tags: [...a.tags], note: d.notes?.[aid] || '', min: v === 'min', forOthers: !!a.forOthers, at: '', legacy: true });
  }
  return out.sort((x, y) => (x.at || '').localeCompare(y.at || ''));
}
export function addEntry(doc, k, e) {
  const d = (doc.days[k] ||= {});
  const id = newId();
  (d.log ||= {})[id] = Object.fromEntries(Object.entries(e).filter(([, v]) => v !== undefined && v !== '' && v !== false));
  return id;
}
export function removeEntry(doc, k, id) {
  const d = doc.days[k];
  if (!d) return;
  if (id.startsWith(LEGACY)) {
    const aid = id.slice(LEGACY.length);
    if (d.done) delete d.done[aid];
    if (d.notes) delete d.notes[aid];
  } else if (d.log) delete d.log[id];
}
// Changing an entry from before the redesign turns it into a regular one.
export function updateEntry(doc, k, id, patch) {
  const e = entries(doc, k).find((x) => x.id === id);
  if (!e) return id;
  if (e.legacy) {
    removeEntry(doc, k, id);
    const { id: _i, legacy: _l, ...rest } = e;
    return addEntry(doc, k, { ...rest, ...patch });
  }
  const cur = doc.days[k].log[id];
  for (const [f, v] of Object.entries(patch)) { if (v === undefined || v === '' || v === false) delete cur[f]; else cur[f] = v; }
  return id;
}
export const tagsFed = (doc, k) => new Set(entries(doc, k).flatMap((e) => e.tags || []));
export const didActivity = (doc, k, aid) => entries(doc, k).some((e) => e.a === aid);

// ---------- The week ----------
// Days before you started (doc.startDate) don't count: in your first week the targets
// shrink to fit the days you actually had.
export function weekFrame(doc, today) {
  const days = weekDays(today);
  const start = doc.startDate || Object.keys(doc.days).sort()[0] || today;
  const first = start > days[0] && start <= today ? start : days[0];
  const counted = days.filter((k) => k >= first);
  return { days, counted, avail: counted.length, idx: counted.indexOf(today) };
}
// A short week scales a target to the days you had, to the nearest whole day.
export const scaled = (target, avail) => (avail < 7 ? Math.max(1, Math.round((target * avail) / 7)) : target);
export function rotationDays(doc, id) { return Object.values(doc.settings.rotation).filter((x) => x === id).length; }

// One weekly count: done so far, target, days left, reachable, how urgent.
function tally(target, counted, idx, today, isDone) {
  const done = counted.filter((k) => k <= today && isDone(k)).length;
  const doneToday = isDone(today);
  const left = counted.length - idx - (doneToday ? 1 : 0);
  const need = Math.max(0, target - done);
  return { target, done, doneToday, left, need, met: done >= target, winnable: need <= left, urgency: need === 0 ? 0 : left <= 0 ? 99 : need / left };
}
// Days each tag was fed this week, against its target.
export function weekTags(doc, today) {
  const { counted, avail, idx } = weekFrame(doc, today);
  const fed = Object.fromEntries(counted.map((k) => [k, tagsFed(doc, k)]));
  return TAG_ORDER.map((tag) => ({
    tag, ...tally(scaled(Number(doc.settings.tagTargets[tag]) || 0, avail), counted, idx, today, (k) => !!fed[k]?.has(tag)),
  }));
}
// The three that are treatment: back & core daily, strength by the rotation, meds daily.
export function treatment(doc, today) {
  const { counted, avail, idx } = weekFrame(doc, today);
  const out = [
    { id: 'back', name: 'Back & core', ...tally(scaled(7, avail), counted, idx, today, (k) => !!anchorStatus(doc, k, 'back')) },
    { id: 'strength', name: 'Strength', ...tally(counted.filter((k) => doc.settings.rotation[weekday(k)] === 'strength').length, counted, idx, today, (k) => didActivity(doc, k, 'strength')) },
  ];
  if ((doc.settings.meds || []).length) out.push({ id: 'meds', name: 'Meds', ...tally(avail, counted, idx, today, (k) => medsStatus(doc, k).all) });
  return out;
}
// The essentials' record: days each one was covered, through today.
export function essentialsWeek(doc, today) {
  const { counted } = weekFrame(doc, today);
  const past = counted.filter((k) => k <= today);
  const n = (f) => past.filter(f).length;
  return {
    days: past.length,
    meds: (doc.settings.meds || []).length ? n((k) => medsStatus(doc, k).all) : null,
    supps: n((k) => suppsStatus(doc, k) === 'full'),
    protein: n((k) => !!proteinStatus(doc, k)),
    sleep: n((k) => !!anchorStatus(doc, k, 'sleep')),
  };
}

// The week's record in your own words: every entry, grouped by tag (an entry with two tags
// shows under both).
// What you did for someone else this week: every entry marked for others, and on how many days.
// Doing things for others is easy to forget by Sunday; this is the record.
export function weekForOthers(doc, today) {
  const { counted } = weekFrame(doc, today);
  const list = counted.filter((k) => k <= today).flatMap((k) => entries(doc, k).filter((e) => e.forOthers).map((e) => ({ ...e, k })));
  return { entries: list, days: new Set(list.map((e) => e.k)).size };
}

export function weekByTag(doc, today) {
  const { counted } = weekFrame(doc, today);
  const all = counted.filter((k) => k <= today).flatMap((k) => entries(doc, k).map((e) => ({ ...e, k })));
  return TAG_ORDER.map((tag) => {
    const list = all.filter((e) => e.tags.includes(tag));
    return { tag, days: new Set(list.map((e) => e.k)).size, entries: list };
  }).filter((x) => x.entries.length);
}

// The week is slipping: from the third counted day on, tags fed well under an even pace,
// or a tag or a treatment target that can no longer be reached.
export function offTrack(doc, today) {
  const tags = weekTags(doc, today);
  const { idx, avail } = weekFrame(doc, today);
  const expected = tags.reduce((a, x) => a + (x.target * idx) / avail, 0);
  const done = tags.reduce((a, x) => a + Math.min(x.done, x.target), 0);
  const lost = [...tags.filter((x) => !x.winnable).map((x) => ({ ...x, name: TAGS[x.tag].label })),
    ...treatment(doc, today).filter((x) => !x.winnable && x.id !== 'meds')];
  return { off: idx >= 2 && (done < expected * 0.67 || lost.length > 0), done, expected: Math.round(expected), lost };
}

// The tags that most need feeding: not fed today, still short this week. Reachable ones
// first (chasing a lost cause is the guilt machine), then the biggest share of days left.
// Physical gets a small lift while it is the 90-day focus.
const FOCUS_BONUS = { physical: 0.15 };
export function hungryTags(doc, today) {
  return weekTags(doc, today).filter((x) => x.need > 0 && !x.doneToday)
    .sort((a, b) => (b.winnable - a.winnable) || (b.urgency + (FOCUS_BONUS[b.tag] || 0)) - (a.urgency + (FOCUS_BONUS[a.tag] || 0)));
}

// The Pivot: one concrete next thing for the evening, from your own library.
// Strength comes first on a strength day while it is short (it is treatment for the back);
// otherwise the activity that feeds the hungriest tags, with a second option beside it.
export function pivotPick(doc, today) {
  const hungry = hungryTags(doc, today);
  const str = treatment(doc, today).find((x) => x.id === 'strength');
  const strengthDay = doc.settings.rotation[weekday(today)] === 'strength';
  const lib = activities(doc).filter((a) => a.id !== 'phone' && !didActivity(doc, today, a.id));
  const rank = Object.fromEntries(hungry.map((x, i) => [x.tag, hungry.length - i]));
  const score = (tags) => (tags || []).reduce((s, t) => s + (rank[t] || 0), 0);
  // Active projects are options too, for Capability.
  const options = [
    ...lib.map((a) => ({ kind: 'activity', a: a.id, name: a.name, tags: a.tags, min: a.min, full: a.full, s: score(a.tags) })),
    ...activeProjects(doc).map((p) => ({ kind: 'project', project: p.id, name: p.name, tags: ['capability'], min: '20 minutes on it', full: 'A full session on it', s: score(['capability']) })),
  ].filter((o) => o.s > 0).sort((x, y) => y.s - x.s || x.tags.length - y.tags.length);
  let first = options[0] || null;
  if (str && strengthDay && !str.doneToday && str.need > 0) {
    const a = activityById(doc, 'strength');
    first = { kind: 'activity', a: 'strength', name: a.name, tags: a.tags, min: a.min, full: a.full, why: 'strength' };
  }
  if (!first) return null;
  const second = options.find((o) => o !== first && o.name !== first.name && (o.tags || []).some((t) => !first.tags.includes(t))) || null;
  return { first, second, hungry: hungry.slice(0, 2), strength: str };
}

// Five or more of the last seven check-ins at mood 2 or below: a hard stretch.
export function hardStretch(doc, today) {
  const moods = Array.from({ length: 7 }, (_, i) => day(doc, addDays(today, -i)).checkin?.mood).filter(Boolean);
  return moods.filter((m) => m <= 2).length >= 5;
}
export function recentBack(doc, today, n = 5) {
  return Array.from({ length: n }, (_, i) => day(doc, addDays(today, -1 - i)).checkin?.back).filter((v) => v != null);
}
export function workoutFor(doc, k) {
  return activityById(doc, doc.settings.rotation[weekday(k)] || 'strength') || activityById(doc, 'strength');
}

// ---------- The coach ----------
// Lower-case the first letter only, so "TRX" and "Peloton" keep their capitals mid-sentence.
export const lc = (s) => String(s || '').replace(/^\p{Lu}(?!\p{Lu})/u, (c) => c.toLowerCase());
const joinAnd = (xs) => xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`;
// Direct and data-driven: name the number, name the action. Softer only in a hard stretch.
export function coachLine(doc, today, hm) {
  if (hardStretch(doc, today)) {
    return 'Mood has been low most of this week. Challenge mode is off. Do the smallest version of one thing, and talk to someone you trust (a friend, your doctor or a therapist) about how this week has gone.';
  }
  const anchorsLeft = MORNING_ANCHORS.filter((id) => !anchorStatus(doc, today, id));
  if (hm < '09:00' && anchorsLeft.length) {
    const back = recentBack(doc, today).filter((v) => v >= 3).length;
    if (back >= 3) return `Back has been 3+ out of 5 on ${back} of the last 5 days. Back & core first, 10 minutes, no negotiating.`;
    const w = workoutFor(doc, today);
    return anchorsLeft.length === 2
      ? `Lights on, then back & core. After that, ${lc(w.name)} is today's suggestion.`
      : `${anchorById(anchorsLeft[0]).name} is the one anchor left this morning.`;
  }
  const tonight = day(doc, today);
  if (hm >= '17:00' && tonight.pivotDone) return 'Tonight\'s one thing is done. Anything else is a bonus. Lights out on time.';
  if (hm >= '17:00' && tonight.pivot === 'couch') return 'Couch night, logged honestly. Lights out on time: tomorrow\'s morning anchors are the reset.';
  const tags = weekTags(doc, today);
  const { idx } = weekFrame(doc, today);
  const empty = tags.filter((x) => x.done === 0 && x.need > 0).map((x) => TAGS[x.tag].label);
  const pick = pivotPick(doc, today);
  const suggest = pick ? ` ${pick.first.why === 'strength' ? 'It\'s a strength day: start there.' : `${pick.first.name}${pick.second ? `, or ${lc(pick.second.name)}` : ''}?`}` : '';
  if (idx >= 1 && empty.length) {
    return `${joinAnd(empty.slice(0, 2))} ${empty.length === 1 ? 'hasn\'t' : 'haven\'t'} been fed this week.${suggest}`;
  }
  const hungry = hungryTags(doc, today).filter((x) => x.winnable);
  if (hungry.length) {
    const h = hungry[0];
    return `${TAGS[h.tag].label}: ${h.done} of ${h.target} days, ${h.left} left.${suggest}`;
  }
  const met = tags.filter((x) => x.met).length;
  return met === tags.length ? 'Every part of you has been fed this week. Rest counts too.'
    : `${met} of ${tags.length} fed to target this week. Keep the floor high: small versions count.`;
}

// ---------- Sync merge ----------
// Three-way merge of two devices' copies, field by field, using the last synced copy
// (base) to tell who changed what. Changed on one side → that side wins; changed on
// both → this device wins, unless it deleted something the other device edited.
const canon = (v) => v === undefined ? undefined : JSON.stringify(v, (k, x) => isObj(x)
  ? Object.fromEntries(Object.keys(x).sort().map((key) => [key, x[key]])) : x);
export function merge3(base, local, remote) {
  if (isObj(local) && isObj(remote)) {
    const out = {};
    for (const key of new Set([...Object.keys(local), ...Object.keys(remote)])) {
      const v = merge3(isObj(base) ? base[key] : undefined, local[key], remote[key]);
      if (v !== undefined) out[key] = v;
    }
    return out;
  }
  const b = canon(base), l = canon(local), r = canon(remote);
  if (l === b) return remote;
  if (r === b) return local;
  return local ?? remote;
}
export const mergeDocs = (base, local, remote) => normalize(merge3(base, local, remote));
