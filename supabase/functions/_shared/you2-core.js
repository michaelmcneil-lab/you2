// You2's shared logic: the practices, weekly targets, the Pivot pick, the coach's
// lines and the sync merge. Used by the app (index.html imports this file) and by
// the you2-notify server function, so both always agree on what "on track" means.
// Plain JavaScript with no imports, so it runs in the browser and in Deno as is.

export const DOMAINS = {
  physical: { label: 'Physical', color: 'rust' },
  mental: { label: 'Mental', color: 'blue' },
  emotional: { label: 'Emotional', color: 'plum' },
  spiritual: { label: 'Spiritual', color: 'moss' },
};
export const DOMAIN_ORDER = ['physical', 'mental', 'emotional', 'spiritual'];

// when: where the practice usually lives in the day. evening: the Pivot may suggest it.
// auto: ticked by the app itself (protein total, supplement list, check-in), not by hand.
export const DEFAULT_PRACTICES = [
  {
    id: 'light', domain: 'physical', name: 'Morning light', target: 7, when: 'morning', mins: 5,
    full: 'Bright lights on at 5:00, then 10 min outside within an hour of sunrise (the drive to work counts)',
    min: 'Step outside for 2 minutes',
    why: 'Light reaching your eyes early in the day anchors your body clock: it times the morning cortisol rise that wakes you up and sets up sleepiness about 14–16 hours later. Before sunrise (most of the winter), bright indoor light is the best you can do; get outside as soon as it is light. Even overcast daylight is many times brighter than indoor lighting. Source: Huberman Lab, "Using Light (Sunlight, Blue Light & Red Light) to Optimize Health".',
  },
  {
    id: 'back', domain: 'physical', name: 'Back & core', target: 7, when: 'morning', mins: 10,
    full: '10 min: cat-camel ×8, curl-up, side plank, bird-dog (short holds, 3 rounds), hip-flexor stretch',
    min: 'Cat-camel ×10 and one bird-dog each side',
    why: 'Daily, low-load core endurance work and gentle spine mobility are first-line care for everyday low-back pain. Consistency matters far more than intensity: short holds, done daily, build the endurance that keeps the spine stable through the day. The routine is based on Stuart McGill\'s "Big 3". Check it with your doctor or a physical therapist before adding load, especially if your back hurts most days.',
  },
  {
    id: 'strength', domain: 'physical', name: 'Strength', target: 3, when: 'evening', mins: 30,
    full: '30 min dumbbells + TRX: goblet squat, TRX row, push-up/press, hinge (RDL), carry',
    min: 'One set each: goblet squat, TRX row, push-up',
    why: 'From your 40s on, muscle and strength decline each year unless you train them. Two or three resistance sessions a week preserve strength, bone density, blood-sugar control and everyday energy, and they protect your back. Source: Huberman Lab guest series with Dr. Andy Galpin (the strength & muscle episode).',
  },
  {
    id: 'cardio', domain: 'physical', name: 'Cardio (Peloton)', target: 3, when: 'evening', mins: 30,
    full: '30–45 min Zone 2 ride: steady, nose-breathing, you could hold a conversation',
    min: '10 min easy spin',
    why: 'Zone 2 cardio builds your aerobic base: more and better mitochondria, more energy, better recovery. Cardiorespiratory fitness (VO2 max) is one of the strongest predictors of healthy lifespan. Aim for about 150 minutes a week, and add one harder session once the base is back. Sources: Huberman Lab, "Fitness Toolkit"; Peter Attia, "Outlive".',
  },
  {
    id: 'mobility', domain: 'physical', name: 'Flexibility & mobility', target: 2, when: 'evening', mins: 20,
    full: '20 min yoga or stretching: hips, hamstrings, upper back',
    min: '5 min hip and hamstring stretch',
    why: 'Tight hips and hamstrings pull on the pelvis and add strain to the lower back. Holding gentle static stretches (about 30 seconds, a few times a week) steadily improves range of motion. Source: Huberman Lab, "Improve Flexibility with Research-Supported Stretching Protocols".',
  },
  {
    id: 'move', domain: 'physical', name: 'Walk / steps', target: 5, when: 'evening', mins: 20,
    full: '8,000+ steps, or a 20-min walk (the dog counts)',
    min: '10-min walk outside',
    why: 'Steady low-intensity movement through the day is separate from workouts and matters on its own: it supports blood sugar, mood and back health, and it is the easiest antidote to a sedentary evening.',
  },
  {
    id: 'sleep', domain: 'physical', name: 'In bed on time', target: 5, when: 'night', mins: 0,
    full: 'Lights out by 9:00 pm',
    min: 'In bed by 9:30 pm',
    why: 'Waking at 4:30 means about 8 hours in bed starts at 8:30–9:00 pm. A consistent bedtime matters as much as total hours: it is what makes 4:30 feel possible. Sleep is the base that energy, mood and willpower are built on.',
  },
  {
    id: 'protein', domain: 'physical', name: 'Protein target', target: 5, when: 'anytime', mins: 0, auto: 'protein',
    full: 'Hit the daily protein target', min: 'Get within 15 g of it',
    why: 'At your age and on a plant-based diet, about 1.2–1.6 g of protein per kg of body weight supports strength gains and preserves muscle. Spread it across meals (25–40 g each); leucine-rich sources such as soy, seitan and pea protein help most. Confirm the target with your doctor.',
  },
  {
    id: 'supps', domain: 'physical', name: 'Supplements', target: 7, when: 'morning', mins: 0, auto: 'supps',
    full: 'Everything on the list', min: 'Most of the list',
    why: 'A vegan diet reliably needs B12, and often vitamin D3, algae-based omega-3 (EPA/DHA), iodine and calcium. Creatine supports strength and may help brain energy, especially for people who eat no meat. Your doctor and bloodwork decide the actual list; the app only keeps track.',
  },
  {
    id: 'learn', domain: 'mental', name: 'Learn something', target: 5, when: 'evening', mins: 30,
    full: '30 min reading, a course or a deep podcast on something you are curious about',
    min: 'Read 5 pages',
    why: 'Curiosity is self-reinforcing: deliberately learning something you care about restores the sense of agency that stress and overload wear down, in a way passive scrolling cannot.',
  },
  {
    id: 'hobby', domain: 'mental', name: 'Skill & hobby time', target: 3, when: 'evening', mins: 45,
    full: '45 min crafting, 3D printing or a new skill',
    min: '15 min: clear one corner of the craft table',
    why: 'Making things with your hands means focused, rewarding effort with something to show for it. That is the opposite of a day of constant context switching, and it rebuilds the identity of someone with interests of their own.',
  },
  {
    id: 'phone', domain: 'mental', name: 'Screens with intent', target: 5, when: 'evening', mins: 0,
    full: 'No TikTok or short video after 5:30 pm',
    min: 'Phone out of reach for the first hour home',
    why: 'Short-form video delivers fast, unpredictable rewards that make everything else feel like effort by comparison. After a depleting day the brain defaults to the easiest reward. Making that reward harder to reach is far more reliable than willpower. Source: Huberman Lab with Dr. Anna Lembke, "Understanding & Treating Addiction".',
  },
  {
    id: 'house', domain: 'mental', name: 'Reset the house', target: 5, when: 'morning', mins: 30,
    full: '30 min pick-up, laundry included', min: 'One load of laundry, or 10 minutes',
    why: 'Clutter keeps reminding you of unfinished business. A daily 30-minute reset keeps the house from becoming another source of guilt, and it gives the craft table back.',
  },
  {
    id: 'journal', domain: 'emotional', name: 'Journal & self-kindness', target: 5, when: 'morning', mins: 5,
    full: '5 min: today\'s intention, one gratitude, one kind thing you would say to a friend in your place',
    min: 'One honest sentence',
    why: 'Self-compassion is not letting yourself off the hook. Research by Kristin Neff and others finds that treating setbacks with kindness increases motivation to improve, while harsh self-criticism predicts avoidance (the couch). Shifting from shame to self-respect is a skill you practise like any other.',
  },
  {
    id: 'checkin', domain: 'emotional', name: 'Evening check-in', target: 7, when: 'night', mins: 1, auto: 'checkin',
    full: 'Mood, energy, back, one win', min: 'Just the mood',
    why: 'Rating mood daily turns "I feel bad lately" into data. After a few weeks you can see what actually moves it (sleep, workouts, food, people, work load) and stop guessing.',
  },
  {
    id: 'connect', domain: 'emotional', name: 'Connect with someone', target: 3, when: 'evening', mins: 30,
    full: 'A real conversation: call, coffee, dinner, a walk together (log it in Circle)',
    min: 'Send one thoughtful message',
    why: 'The quality of your relationships is the strongest predictor of long-term happiness and health found in the 80-year Harvard Study of Adult Development. Connection takes effort when you are depleted, and that is when it helps most.',
  },
  {
    id: 'meditate', domain: 'spiritual', name: 'Meditation', target: 5, when: 'morning', mins: 10,
    full: '10–15 min meditation', min: '3 slow breaths, eyes closed',
    why: 'Even short daily meditation (13 minutes a day for 8 weeks in one study) improved attention, mood and emotional regulation. It trains you to notice a thought or urge (the couch, the phone) without automatically acting on it. Sources: Basso et al., 2019; Huberman Lab, "How Meditation Works & Science-Based Effective Meditations".',
  },
  {
    id: 'nsdr', domain: 'spiritual', name: 'Yoga Nidra / NSDR', target: 3, when: 'evening', mins: 20,
    full: '20 min Yoga Nidra', min: '10 min NSDR',
    why: 'Non-sleep deep rest (Yoga Nidra) restores mental energy without sleep. One study measured a large rise in dopamine in the striatum during Yoga Nidra. It is an ideal way to change gear between work and evening: recovery, not one more task. Source: Kjaer et al., 2002; Huberman Lab, "NSDR" episodes.',
  },
  {
    id: 'nature', domain: 'spiritual', name: 'Time in nature', target: 4, when: 'evening', mins: 30,
    full: '30 min outside: trail, park, yard, water', min: '5 min outside, phone in pocket',
    why: 'Time in nature reliably lowers stress and rumination. A study of nearly 20,000 people found that about 120 minutes a week in nature, in any pattern, was linked to better health and wellbeing (White et al., 2019). Bring the dog.',
  },
  {
    id: 'service', domain: 'spiritual', name: 'Purpose & service', target: 1, when: 'evening', mins: 60,
    full: 'Something for someone else or a cause you care about', min: 'One deliberate act of kindness',
    why: 'Doing things for others is one of the most reliable ways to lift your own mood and sense of meaning, and it gets attention off yourself and onto something larger.',
  },
];

// The Morning Hour: the same skeleton every day; the workout block rotates by weekday.
export const DEFAULT_ROTATION = { 1: 'strength', 2: 'cardio', 3: 'mobility', 4: 'strength', 5: 'cardio', 6: 'strength', 0: 'mobility' };
export const MORNING_STEPS = ['light', 'back', '@workout', 'meditate', 'journal'];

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
  // Meds: names live only in your own data. A daily checklist, apart from supplements and
  // weekly targets; one reminder at medsTime if any aren't ticked.
  meds: [], medsTime: '09:00',
};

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
  d.version = 1;
  d.vision = { ...DEFAULT_VISION, ...(isObj(d.vision) ? d.vision : {}) };
  d.settings = { ...DEFAULT_SETTINGS, ...(isObj(d.settings) ? d.settings : {}) };
  d.settings.rotation = { ...DEFAULT_ROTATION, ...(isObj(d.settings.rotation) ? d.settings.rotation : {}) };
  if (!Array.isArray(d.settings.supplements)) d.settings.supplements = [...DEFAULT_SUPPLEMENTS];
  if (!Array.isArray(d.settings.meds)) d.settings.meds = [];
  // Practices are kept by id (not as a list) so two devices' edits merge cleanly.
  // Only what you change is stored; the rest comes from the defaults above.
  d.practices = isObj(d.practices) ? d.practices : {};
  d.days = isObj(d.days) ? d.days : {};
  return d;
}

// Every practice with your changes applied, in the default order, then any you added.
export function practices(doc) {
  const out = DEFAULT_PRACTICES.map((p, i) => ({ active: true, order: i, ...p, ...(doc.practices[p.id] || {}) }));
  for (const [id, p] of Object.entries(doc.practices)) {
    if (!DEFAULT_PRACTICES.some((x) => x.id === id) && p && p.name) out.push({ active: true, order: 100, when: 'evening', target: 3, domain: 'physical', ...p, id });
  }
  return out.sort((a, b) => DOMAIN_ORDER.indexOf(a.domain) - DOMAIN_ORDER.indexOf(b.domain) || a.order - b.order);
}
export const activePractices = (doc) => practices(doc).filter((p) => p.active && !p.removed);
export const practiceById = (doc, id) => practices(doc).find((p) => p.id === id);

export function day(doc, k) { return doc.days[k] || {}; }
export function medsStatus(doc, k) {
  const list = doc.settings.meds || [], d = day(doc, k);
  const taken = list.filter((m) => d.meds?.[m]).length;
  return { taken, total: list.length, all: list.length > 0 && taken === list.length };
}
export const proteinTotal = (doc, k) => (day(doc, k).protein || []).reduce((s, e) => s + (Number(e.g) || 0), 0);

// How a practice went on a day: 'full', 'min' or null. Auto practices come from what you logged.
export function status(doc, k, p) {
  const d = day(doc, k);
  if (p.auto === 'protein') {
    const t = proteinTotal(doc, k), target = Number(doc.settings.proteinTarget) || 0;
    return target && t >= target ? 'full' : target && t >= target - 15 ? 'min' : null;
  }
  if (p.auto === 'supps') {
    const list = doc.settings.supplements || [], got = list.filter((s) => d.supps?.[s]).length;
    return list.length && got === list.length ? 'full' : got >= Math.ceil(list.length / 2) && got > 0 ? 'min' : null;
  }
  if (p.auto === 'checkin') {
    const c = d.checkin;
    return c && c.mood ? (c.energy && (c.win || c.note) ? 'full' : 'min') : null;
  }
  return d.done?.[p.id] || null;
}

export function workoutFor(doc, k) {
  const id = doc.settings.rotation[weekday(k)] || 'strength';
  return practiceById(doc, id) || practiceById(doc, 'strength');
}
export function morningSteps(doc, k) {
  return MORNING_STEPS.map((s) => (s === '@workout' ? workoutFor(doc, k) : practiceById(doc, s))).filter((p) => p && p.active && !p.removed);
}

// Practices where it helps to write down what you did, so the week is easy to remember.
export const NOTE_PRACTICES = ['house', 'journal', 'learn', 'hobby', 'connect', 'nature', 'service'];
export const noteFor = (doc, k, id) => day(doc, k).notes?.[id] || '';
// The week's inventory: for each of those practices, every day it was done (with what you
// wrote, if anything) and any note on a day it wasn't ticked.
export function weekNotes(doc, today) {
  const { counted } = weekFrame(doc, today);
  return activePractices(doc).filter((p) => NOTE_PRACTICES.includes(p.id)).map((p) => ({
    p,
    entries: counted.filter((k) => k <= today && (status(doc, k, p) || noteFor(doc, k, p.id)))
      .map((k) => ({ k, status: status(doc, k, p), note: noteFor(doc, k, p.id) })),
  })).filter((x) => x.entries.length);
}

// ---------- The week ----------
// For each active practice: done this week, target, days left (today included, if
// not yet done today), whether the target is still reachable, and how urgent it is.
// Days before you started (doc.startDate) don't count: in your first week the targets
// shrink to fit the days you actually had.
export function weekFrame(doc, today) {
  const days = weekDays(today);
  // Your start: set explicitly, else the first day anything was logged, else today.
  const start = doc.startDate || Object.keys(doc.days).sort()[0] || today;
  const first = start > days[0] && start <= today ? start : days[0];
  const counted = days.filter((k) => k >= first);
  return { days, counted, avail: counted.length, idx: counted.indexOf(today) };
}
// Workouts in the Morning Hour rotation get their target from it: one per rotation day,
// so the targets can never ask for more sessions than the rotation schedules.
export function rotationDays(doc, id) {
  return Object.values(doc.settings.rotation).filter((x) => x === id).length;
}
export function weekTarget(doc, p, counted) {
  if (rotationDays(doc, p.id) > 0) return counted.filter((k) => doc.settings.rotation[weekday(k)] === p.id).length;
  // A short first week scales the target to the days you had, to the nearest whole day.
  return counted.length < 7 ? Math.max(1, Math.round((p.target * counted.length) / 7)) : p.target;
}
export function weekStats(doc, today) {
  const { counted, avail, idx } = weekFrame(doc, today);
  return activePractices(doc).map((p) => {
    const target = weekTarget(doc, p, counted);
    const done = counted.filter((k) => k <= today && status(doc, k, p)).length;
    const doneToday = !!status(doc, today, p);
    const left = avail - idx - (doneToday ? 1 : 0); // days still available, today included if open
    const need = Math.max(0, target - done);
    // Where you'd be if spreading the target evenly across the week, through yesterday.
    const pace = (target * idx) / avail;
    return {
      p, target, done, need, left, doneToday,
      met: done >= target,
      winnable: need <= left,
      behind: done + 0.01 < pace - 1, // more than a day behind an even pace
      urgency: need === 0 ? 0 : left <= 0 ? 99 : need / left,
    };
  });
}

export function domainSummary(stats) {
  return DOMAIN_ORDER.map((dom) => {
    const s = stats.filter((x) => x.p.domain === dom);
    const done = s.reduce((a, x) => a + Math.min(x.done, x.target), 0);
    const target = s.reduce((a, x) => a + x.target, 0);
    return { domain: dom, done, target };
  });
}

// The week is slipping: from the third counted day on, more than a third behind an even pace,
// or something that can no longer be reached.
export function offTrack(doc, today) {
  const stats = weekStats(doc, today);
  const { idx, avail } = weekFrame(doc, today);
  const expected = stats.reduce((a, x) => a + (x.target * idx) / avail, 0);
  const done = stats.reduce((a, x) => a + Math.min(x.done, x.target), 0);
  const lost = stats.filter((x) => !x.winnable);
  return { off: idx >= 2 && (done < expected * 0.67 || lost.length > 0), done, expected: Math.round(expected), lost };
}

// The Pivot: one concrete next action for the evening, the open practice that this
// week needs most. Physical first while it is the 90-day focus.
const FOCUS_BONUS = { physical: 0.15, mental: 0, emotional: 0.05, spiritual: 0.05 };
export function pivotPick(doc, today) {
  const open = weekStats(doc, today).filter((x) => x.p.when === 'evening' && !x.doneToday && x.need > 0 && x.p.id !== 'phone');
  // A target that can still be reached beats one that can't: chasing a lost cause is
  // the guilt machine. Then the one that needs the biggest share of the days left.
  open.sort((a, b) => (b.winnable - a.winnable)
    || (b.urgency + (FOCUS_BONUS[b.p.domain] || 0)) - (a.urgency + (FOCUS_BONUS[a.p.domain] || 0)));
  return open[0] || null;
}

// Five or more of the last seven check-ins at mood 2 or below: a hard stretch.
export function hardStretch(doc, today) {
  const moods = Array.from({ length: 7 }, (_, i) => day(doc, addDays(today, -i)).checkin?.mood).filter(Boolean);
  return moods.filter((m) => m <= 2).length >= 5;
}

export function recentBack(doc, today, n = 5) {
  return Array.from({ length: n }, (_, i) => day(doc, addDays(today, -1 - i)).checkin?.back).filter((v) => v != null);
}

// ---------- The coach ----------
// Lower-case the first letter only, so "TRX" and "Peloton" keep their capitals mid-sentence.
export const lc = (s) => String(s || '').replace(/^\p{Lu}(?!\p{Lu})/u, (c) => c.toLowerCase());
// Direct and data-driven: name the number, name the action. Softer only in a hard stretch.
export function coachLine(doc, today, hm) {
  const stats = weekStats(doc, today);
  const morning = morningSteps(doc, today);
  const mDone = morning.filter((p) => status(doc, today, p)).length;
  if (hardStretch(doc, today)) {
    return 'Mood has been low most of this week. Challenge mode is off. Do the smallest version of one thing, and talk to someone you trust (a friend, your doctor or a therapist) about how this week has gone.';
  }
  if (hm < '09:00' && mDone < morning.length) {
    const back = recentBack(doc, today).filter((v) => v >= 3).length;
    const w = workoutFor(doc, today);
    if (mDone === 0) {
      return back >= 3
        ? `Back has been 3+ out of 5 on ${back} of the last 5 days. Back & core first, 10 minutes, no negotiating.`
        : `Morning Hour: ${lc(w.name)} today. Lights on, back & core first. The first 10 minutes decide the rest.`;
    }
    return `${mDone} of ${morning.length} done. Keep going: ${lc(morning.find((p) => !status(doc, today, p)).name)} next.`;
  }
  const pick = pivotPick(doc, today);
  const { idx } = weekFrame(doc, today);
  const lost = stats.filter((x) => !x.winnable);
  const tonight = day(doc, today);
  if (hm >= '17:00' && tonight.pivotDone) return 'Tonight\'s one thing is done. Anything else is a bonus. Lights out on time.';
  if (hm >= '17:00' && tonight.pivot === 'couch') return 'Couch night, logged honestly. Lights out on time: tomorrow\'s Morning Hour is the reset.';
  if (hm >= '17:00' && pick) {
    return `${pick.p.name}: ${pick.done} of ${pick.target} with ${pick.left} day${pick.left === 1 ? '' : 's'} left. That is tonight's one thing.`;
  }
  if (lost.length && idx >= 3) {
    return `${lost.map((x) => x.p.name).slice(0, 2).join(' and ')} can't hit target this week. Fine. Learn why, and set next week's target where you will actually hit it.`;
  }
  const behind = stats.filter((x) => x.behind).sort((a, b) => b.urgency - a.urgency);
  if (behind.length) {
    const b = behind[0];
    return `${b.p.name} is ${b.done} of ${b.target} with ${b.left} days left. Plan where it goes today.`;
  }
  const met = stats.filter((x) => x.met).length;
  return met ? `${met} target${met === 1 ? '' : 's'} already met this week. Keep the floor high: minimum versions count.`
    : 'On pace. Do the next thing on the list.';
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
