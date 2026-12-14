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
// The quick-add buttons for protein. Yours to change under Settings → Nutrition.
export const PROTEIN_FOODS = [
  { name: 'Tofu, ½ block', g: 20 }, { name: 'Tempeh, 100 g', g: 20 }, { name: 'Seitan, 85 g', g: 21 },
  { name: 'Lentils, 1 cup', g: 18 }, { name: 'Beans, 1 cup', g: 15 }, { name: 'Edamame, 1 cup', g: 17 },
  { name: 'Soy milk, 1 cup', g: 8 }, { name: 'Huel Protein', g: 35 }, { name: 'Peanut butter, 2 tbsp', g: 7 },
];

// Your vision lives only in your own data (never in this public code): you write it once
// under Future self, and the coach quotes it back to you.
export const DEFAULT_VISION = { day: '', why: '' };

export const DEFAULT_SETTINGS = {
  morningTime: '05:00', pivotTime: '17:30', checkinTime: '20:30',
  proteinTarget: 110, supplements: DEFAULT_SUPPLEMENTS, proteinFoods: PROTEIN_FOODS, rotation: DEFAULT_ROTATION,
  tagTargets: DEFAULT_TAG_TARGETS,
  // Meds: names live only in your own data. A daily checklist, apart from supplements and
  // weekly targets; one reminder at medsTime if any aren't ticked.
  meds: [], medsTime: '09:00',
};
export const PROJECT_KINDS = { home: 'Home', learning: 'Learning' };
export const BOOK_KINDS = { book: 'Book', podcast: 'Podcast' };
export const BOOK_STATUS = { reading: 'Reading', next: 'Up next', done: 'Done' };

// ---------- Training: the exercise library ----------
// Each exercise has a type, a short how-to, a link to a fuller guide (with pictures) and
// why it matters. Yours to change under Future self, like the activity library.
export const EXERCISE_TYPES = {
  core: { label: 'Back & core', short: 'Core' },
  strength: { label: 'Strength', short: 'Strength' },
  cardio: { label: 'Cardio', short: 'Cardio' },
  mobility: { label: 'Stretching & mobility', short: 'Flexibility' },
};
export const EXERCISE_TYPE_ORDER = ['core', 'strength', 'cardio', 'mobility'];
// The morning back & core anchor, in order.
export const BACK_ROUTINE = ['cat-cow', 'curl-up', 'side-plank-knees', 'bird-dog', 'hip-flexor'];
// Which exercises each workout offers to tick.
export const EXERCISES_FOR = { strength: ['strength', 'core'], cardio: ['cardio'], run: ['cardio'], move: ['cardio'], mobility: ['mobility', 'core'], back: ['core', 'mobility'] };

const ACE = 'https://www.acefitness.org/resources/everyone/exercise-library/';
const BIG3 = 'https://www.acefitness.org/resources/pros/expert-articles/7077/low-back-exercises-stuart-mcgill-s-big-three/';
const STRETCH_WHY = 'Huberman\'s flexibility episode sums up the research: static holds of about 30 seconds, 2–4 sets, adding up to at least 5 minutes per muscle group per week, spread over about 5 days. Gentle works: holding at 30–40% of the way to discomfort improved range of motion. Warm up a little first.';
const STRENGTH_WHY = 'Huberman, summing up his series with Dr. Andy Galpin, puts the target for strength at roughly 6–10 hard sets per muscle group per week, split over 2–3 sessions, stopping a rep or two short of failure.';

export const DEFAULT_EXERCISES = [
  // Back & core: the morning anchor and the end of a strength session.
  {
    id: 'bird-dog', name: 'Bird dog', type: 'core', link: ACE + '14/bird-dog/',
    how: 'On hands and knees, hands under shoulders, knees under hips. Brace lightly, then reach one arm forward and the opposite leg back until both are level with your body. Hold 8–10 seconds, return, switch sides. Your back stays still: no arching, no hips tipping.',
    why: 'One of Stuart McGill\'s "Big 3" for low-back pain. It trains the back extensors and glutes while the spine stays neutral and still, so you build endurance without loading the spine. McGill favours short holds of about 10 seconds, repeated, over long holds that let form slip.',
  },
  {
    id: 'curl-up', name: 'McGill curl-up', type: 'core', link: BIG3,
    how: 'Lie on your back, one knee bent and one leg straight, hands under the small of your back to keep its natural curve. Lift your head and shoulders just off the floor as one piece (no chin tuck, no flattening the back). Hold 8–10 seconds. Switch the bent leg halfway through.',
    why: 'The second of McGill\'s "Big 3". It works the abdominal wall with far less bending of the spine than a sit-up or crunch, which matters when repeated spine flexion is part of what aggravates your back.',
  },
  {
    id: 'side-plank-knees', name: 'Side plank, knees', type: 'core', link: ACE + '100/side-plank-modified/',
    how: 'On your side, elbow under shoulder, knees bent behind you. Lift your hips until your body is straight from head to knees. Hold 8–10 seconds, lower, repeat; then the other side.',
    why: 'The third of McGill\'s "Big 3". It trains the muscles along the sides of the trunk (obliques, quadratus lumborum) that hold the spine steady when you carry, twist or stand on one leg. Start on the knees and move to the full version when 10-second holds feel easy.',
  },
  {
    id: 'side-plank', name: 'Side plank, full', type: 'core', link: ACE + '101/side-plank-with-straight-leg/',
    how: 'As the knee version, but legs straight and feet stacked (or one in front of the other). Hips high, body in one line. Hold 8–10 seconds, repeat, switch sides.',
    why: 'The progression of the knee side plank: more load on the same stabilising muscles. Keep holds short and repeated rather than long.',
  },
  {
    id: 'dead-bug', name: 'Dead bug', type: 'core', link: ACE + '147/supine-dead-bug/',
    how: 'On your back, arms pointing at the ceiling, hips and knees bent to 90°. Keep your lower back gently against the floor while you slowly lower one arm and the opposite leg toward the floor, then return. Alternate sides.',
    why: 'Trains the trunk to stay steady while the arms and legs move, which is what walking, lifting and carrying ask of it. A good partner to the bird dog, from the other side.',
  },
  {
    id: 'glute-bridge', name: 'Glute bridge', type: 'core', link: ACE + '145/glute-bridge-single-leg-progression/',
    how: 'On your back, knees bent, feet flat and hip-width apart. Squeeze your glutes and lift your hips until your body is straight from shoulders to knees; don\'t arch your lower back. Pause, lower slowly. Progress to one leg.',
    why: 'Long days of sitting leave the glutes weak and the hip flexors tight, and the lower back picks up the slack. Strong glutes share the load when you bend, lift and climb stairs.',
  },
  {
    id: 'suitcase-carry', name: 'Suitcase carry', type: 'core', link: ACE + '358/suitcase-carry/',
    how: 'Hold one heavy dumbbell or kettlebell at your side. Stand tall and walk 20–40 metres without leaning toward or away from the weight. Switch hands.',
    why: 'A loaded carry with the weight on one side: your trunk has to resist being pulled sideways the whole time. McGill uses carries to build the core stiffness that protects the spine in everyday life (shopping bags, laundry baskets).',
  },
  // Strength: the strength day (dumbbells and TRX).
  {
    id: 'goblet-squat', name: 'Goblet squat', type: 'strength', link: ACE + '362/goblet-squat/',
    how: 'Hold one dumbbell vertically against your chest. Feet a little wider than hips. Sit down between your heels, chest up, knees tracking over your toes, as deep as you can with a neutral back. Drive back up through the whole foot.',
    why: 'The friendliest way to load a squat: the weight in front keeps you upright, which spares the lower back. Legs are your largest muscles, and keeping them strong is what lets you get up off the floor and climb stairs at 80. ' + STRENGTH_WHY,
  },
  {
    id: 'split-squat', name: 'Bulgarian split squat', type: 'strength', link: ACE + '366/bulgarian-split-squat/',
    how: 'Back foot resting on a bench behind you, front foot far enough forward that the knee stays over the foot. Dumbbells at your sides. Lower straight down until the back knee nearly touches the floor, then push up through the front heel.',
    why: 'One leg at a time: big strength and balance gains with light weights, and imbalances between sides show up and even out. Little load goes through the spine.',
  },
  {
    id: 'reverse-lunge', name: 'Reverse lunge', type: 'strength', link: ACE + '319/reverse-lunge/',
    how: 'Stand tall, dumbbells at your sides. Step one foot back and lower until both knees are bent about 90°. Push through the front foot to return. Alternate legs.',
    why: 'An easier-on-the-knees lunge (stepping back rather than forward) that builds single-leg strength and balance for stairs, hills and the garden.',
  },
  {
    id: 'hip-hinge', name: 'Hip hinge (dowel drill)', type: 'strength', link: ACE + '33/hip-hinge/',
    how: 'Hold a broomstick along your back touching your head, upper back and tailbone. Soft knees. Push your hips back and tip your chest forward, keeping all three contact points, until you feel your hamstrings. Stand back up by driving the hips forward.',
    why: 'Learning to bend at the hips instead of the lower back is the single most useful movement skill for a sore back: it is how you should pick up anything from the floor. Master it before loading the Romanian deadlift.',
  },
  {
    id: 'rdl', name: 'Romanian deadlift (dumbbells)', type: 'strength', link: ACE + '317/romanian-deadlift/',
    how: 'Dumbbells in front of your thighs, soft knees. Hinge: push your hips back and slide the weights down your legs, back flat, until you feel a strong hamstring stretch (around mid-shin). Drive the hips forward to stand. The guide shows a barbell; dumbbells work the same way.',
    why: 'Strengthens the whole back of the body (hamstrings, glutes, back extensors) in the hinge pattern. Done with a flat back and modest weight, a stronger posterior chain is protective for the lower back. Check with your physical therapist before loading it if your back is flaring.',
  },
  {
    id: 'row', name: 'Single-arm dumbbell row', type: 'strength', link: ACE + '126/single-arm-row/',
    how: 'One hand and knee on a bench, back flat, dumbbell in the other hand. Pull the weight toward your hip, elbow close to your side, squeezing the shoulder blade back. Lower slowly.',
    why: 'Pulling work balances all the pushing and forward-hunching of desk work and phones, and supports posture and shoulder health. The bench support keeps your spine unloaded.',
  },
  {
    id: 'trx-row', name: 'TRX row', type: 'strength', link: 'https://www.trxtraining.com/blogs/news/trx-inverted-row',
    how: 'Hold the TRX handles, arms straight, and lean back with your body in a straight line. Pull your chest to the handles, shoulder blades squeezing together, then lower with control. Walk your feet forward to make it harder.',
    why: 'A row you can scale by changing your angle. It trains the upper back while your trunk holds a plank, so it doubles as core work.',
  },
  {
    id: 'push-up', name: 'Push-up (knees → full)', type: 'strength', link: ACE + '13/bent-knee-push-up/',
    how: 'Hands a little wider than shoulders. From your knees (or toes), body in one straight line, lower your chest to just above the floor, elbows about 45° from your sides, then press back up. Move to full push-ups when you can do 12–15 clean reps from the knees.',
    why: 'In a 10-year study of 1,100 active men, those who could do 40+ push-ups had a far lower rate of cardiovascular events than those who could do fewer than 10 (Yang et al., JAMA Network Open, 2019). It is an association, not proof, but push-up capacity is a simple marker of fitness worth tracking.',
  },
  {
    id: 'chest-press', name: 'Dumbbell chest press', type: 'strength', link: ACE + '19/chest-press/',
    how: 'On your back on a bench (or the floor), a dumbbell in each hand above your chest. Lower until your elbows are just below the bench (or touch the floor), then press back up.',
    why: 'Pushing strength for the chest, shoulders and triceps, with the back fully supported. A good swap for push-ups when your wrists complain.',
  },
  {
    id: 'step-up', name: 'Step-up', type: 'strength', link: ACE + '28/step-up/',
    how: 'Facing a sturdy box or step at knee height or lower, put one whole foot on it. Push through that heel to stand up on the box, then step down with control. Do all reps on one leg, then switch. Hold dumbbells to progress.',
    why: 'Stair-climbing strength, one leg at a time. It translates directly to daily life, hiking and the garden.',
  },
  {
    id: 'farmers-carry', name: "Farmer's carry", type: 'strength', link: ACE + '359/farmer-s-carry/',
    how: 'A heavy dumbbell in each hand at your sides. Stand tall, shoulders down, and walk 30–40 metres with short, steady steps. Rest, repeat.',
    why: 'Builds grip, shoulders and trunk in one move. In the PURE study of nearly 140,000 adults in 17 countries, weaker grip strength predicted death from all causes and cardiovascular disease, more strongly than systolic blood pressure did (Leong et al., The Lancet, 2015). Grip is a window on overall strength.',
  },
  {
    id: 'calf-raise', name: 'Calf raise', type: 'strength', link: ACE + '294/calf-raise/',
    how: 'Stand on the edge of a step, holding a rail for balance. Rise up onto your toes as high as you can, pause, then lower slowly until your heels dip below the step. Progress to one leg.',
    why: 'Strong calves and ankles absorb the impact of walking and running and help balance, which declines with age unless trained.',
  },
  // Cardio: the Peloton, runs and walks.
  {
    id: 'zone2', name: 'Zone 2 ride', type: 'cardio', link: 'https://www.hubermanlab.com/wp-content/uploads/2022/11/Neural_Network_Newsletter_Foundational_Fitness_Protocol.pdf',
    how: '30–60 minutes on the Peloton at a steady effort where you can still talk in full sentences but would rather not. Nose breathing is a good check. Low resistance, steady cadence.',
    why: 'Huberman\'s Foundational Fitness Protocol puts 150–200 minutes a week of Zone 2 cardio at the base of a training week. It builds the aerobic engine (more and better mitochondria, a stronger heart) that everything else draws on, and it is easy enough to recover from day after day.',
  },
  {
    id: '4x4', name: 'Norwegian 4×4 intervals', type: 'cardio', link: 'https://pubmed.ncbi.nlm.nih.gov/17414804/',
    how: 'On the Peloton: 10 min easy warm-up, then 4 rounds of 4 minutes hard (about 85–95% of max heart rate: you can only get out a word or two) with 3 minutes easy spinning between. Cool down 5 min. Once a week, when your base is back.',
    why: 'In Helgerud et al. (2007), 4×4 intervals raised VO2 max clearly more than the same amount of moderate training. VO2 max, your ceiling for using oxygen, is one of the strongest predictors of how long and how well you live. Huberman\'s protocol includes one hard session like this a week.',
  },
  {
    id: 'brisk-walk', name: 'Brisk walk', type: 'cardio', link: 'https://www.nhs.uk/live-well/exercise/running-and-aerobic-exercises/walking-for-health/',
    how: 'Walk fast enough that you breathe harder and could talk but not sing. 20–30 minutes, outside if you can. The dog counts.',
    why: 'Brisk walking is real cardio for most people and is gentle on the back: walking is one of the best-supported habits for everyday low-back pain. Outside, it adds daylight and green space too.',
  },
  {
    id: 'meal-walk', name: 'Walk after a meal', type: 'cardio', link: 'https://pubmed.ncbi.nlm.nih.gov/35147898/',
    how: '10–15 minutes of easy walking within half an hour after eating, especially after dinner.',
    why: 'A 2022 meta-analysis (Buffey et al., Sports Medicine) found that breaking up sitting with light walking blunted the rise in blood sugar after meals, more than standing did. A short walk after dinner is also a natural break between the day and the evening.',
  },
  {
    id: 'easy-run', name: 'Easy run (Couch to 5K)', type: 'cardio', link: 'https://www.nhs.uk/live-well/exercise/running-and-aerobic-exercises/get-running-with-couch-to-5k/',
    how: 'Run at a pace where you can hold a conversation; walk breaks are fine. Coming back to running, follow the NHS Couch to 5K plan: 3 runs a week, building from 1-minute run intervals over 9 weeks.',
    why: 'Running is efficient Zone 2 training and, outdoors, also feeds Nature and Mental. Build slowly: heart and lungs adapt in weeks, but tendons and joints take months.',
  },
  // Stretching & mobility: Yoga & mobility days and after workouts.
  {
    id: 'cat-cow', name: 'Cat-cow', type: 'mobility', link: ACE + '15/cat-cow/',
    how: 'On hands and knees. Slowly round your back up toward the ceiling (cat), then let it sag gently as you lift your head and tailbone (cow). Move within a comfortable range, 8–10 slow cycles.',
    why: 'McGill uses it to start his back routine: gentle, unloaded motion that eases stiffness in the spine without stretching it to end range. It is a warm-up, not a stretch to push.',
  },
  {
    id: 'hip-flexor', name: 'Kneeling hip flexor stretch', type: 'mobility', link: ACE + '142/kneeling-hip-flexor-stretch/',
    how: 'Kneel on one knee (pad under it), other foot in front. Tuck your pelvis under (squeeze the glute of the kneeling leg), then shift forward slightly until you feel a stretch at the front of the hip. Hold 30 seconds, 2–3 times per side.',
    why: 'Hours of sitting shorten the hip flexors, which attach to the lumbar spine and pull it into an arch when you stand. Stretching them is one of the most direct ways to ease a desk-worker\'s back. ' + STRETCH_WHY,
  },
  {
    id: 'hamstring', name: 'Supine hamstring stretch', type: 'mobility', link: ACE + '235/supine-hamstrings-stretch/',
    how: 'On your back, loop a strap or towel around one foot and raise that leg, knee almost straight, until you feel a stretch behind the thigh. Keep the other leg on the floor. Hold 30 seconds, 2–3 times per side.',
    why: 'Tight hamstrings tilt the pelvis and make every forward bend come from the lower back. Stretching lying down keeps the spine supported, which is why it is safer than toe touches. ' + STRETCH_WHY,
  },
  {
    id: 'figure-4', name: 'Figure-4 / 90-90 hip stretch', type: 'mobility', link: ACE + '148/supine-90-90-hip-rotator-stretch/',
    how: 'On your back, knees bent. Cross one ankle over the opposite knee, then pull that lower leg toward your chest until you feel a stretch deep in the hip and buttock. Hold 30 seconds, 2–3 times per side.',
    why: 'Stretches the deep hip rotators (including the piriformis), which tighten with sitting and can refer pain into the buttock and lower back. ' + STRETCH_WHY,
  },
  {
    id: 'open-book', name: 'Thoracic open book', type: 'mobility', link: 'https://www.cuh.nhs.uk/patient-information/thoracic-spine-exercises/',
    how: 'Lie on your side, knees bent to 90°, arms straight out in front, palms together. Keeping your knees together, sweep the top arm up and over to open your chest to the ceiling, following your hand with your eyes. Pause, return. 8–10 per side.',
    why: 'When the upper back is stiff, the lower back and neck end up doing its twisting. Restoring rotation through the upper back spares the lumbar spine.',
  },
  {
    id: 'chest-stretch', name: 'Standing chest stretch', type: 'mobility', link: ACE + '209/standing-chest-stretch/',
    how: 'Stand in a doorway with your forearm on the frame, elbow at shoulder height. Step forward gently until you feel a stretch across the chest. Hold 30 seconds, 2–3 times per side.',
    why: 'Undoes the rounded-shoulder posture of a day at a desk and on a phone, and pairs with rows to keep the shoulders healthy. ' + STRETCH_WHY,
  },
  {
    id: 'calf-stretch', name: 'Calf stretch', type: 'mobility', link: ACE + '152/standing-dorsi-flexion-calf-stretch/',
    how: 'Hands on a wall, one foot back, heel down, back knee straight. Lean forward until you feel the stretch in the calf. Hold 30 seconds; then bend the back knee slightly to reach the lower calf. 2–3 times per side.',
    why: 'Tight calves limit ankle bend, which changes how you squat, walk and run, and can push strain up the chain. Especially useful after runs. ' + STRETCH_WHY,
  },
  {
    id: 'childs-pose', name: "Child's pose", type: 'mobility', link: ACE + '227/childs-pose/',
    how: 'Kneel, big toes together, knees apart. Sit back toward your heels and walk your hands forward, forehead to the floor. Breathe slowly into your back for 30–60 seconds.',
    why: 'A gentle, supported rest for the back and hips, and slow breathing in it calms the nervous system. A good way to end a session, or to start the evening.',
  },
];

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
  d.settings.proteinFoods = (Array.isArray(d.settings.proteinFoods) ? d.settings.proteinFoods : PROTEIN_FOODS).map((f) => ({ ...f }));
  // Kept by id (not as lists) so two devices' edits merge cleanly. Only what you change
  // is stored; the rest comes from the defaults above.
  d.activities = isObj(d.activities) ? d.activities : {};
  d.projects = isObj(d.projects) ? d.projects : {};
  d.books = isObj(d.books) ? d.books : {};
  d.exercises = isObj(d.exercises) ? d.exercises : {};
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

// Books & podcasts: what you're reading or listening to. Sessions are log entries with a
// book id, and their notes are what you learned. No page counts: notes, then mark it done.
export function books(doc) {
  return Object.entries(doc.books).filter(([, b]) => isObj(b) && b.name && !b.removed)
    .map(([id, b]) => ({ kind: 'book', status: 'reading', ...b, id }))
    .sort((a, b) => (a.created || '').localeCompare(b.created || ''));
}
export const readingNow = (doc) => books(doc).filter((b) => b.status === 'reading');
export const bookLabel = (b) => `${BOOK_KINDS[b.kind] || 'Book'}: ${b.name}`;
// Every session of a book, oldest first, with its day.
export function bookSessions(doc, id) {
  return Object.keys(doc.days).sort().flatMap((k) => entries(doc, k).filter((e) => e.book === id).map((e) => ({ ...e, k })));
}

// The exercise library: defaults plus your changes, and your own.
export function exercises(doc) {
  const out = DEFAULT_EXERCISES.map((x, i) => ({ order: i, ...x, ...(doc.exercises[x.id] || {}) }));
  for (const [id, x] of Object.entries(doc.exercises)) {
    if (!DEFAULT_EXERCISES.some((d) => d.id === id) && isObj(x) && x.name) out.push({ order: 100, type: 'strength', how: '', why: '', link: '', ...x, id, mine: true });
  }
  return out.filter((x) => !x.removed && EXERCISE_TYPES[x.type]).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}
export const exerciseById = (doc, id) => exercises(doc).find((x) => x.id === id) || null;
// The exercises a workout offers to tick: by activity id (or 'back' for the anchor).
export function exercisesFor(doc, aid) {
  const types = EXERCISES_FOR[aid];
  return types ? exercises(doc).filter((x) => types.includes(x.type)) : [];
}
// The days you did an exercise (ticked in a log entry), newest first.
export function exerciseDays(doc, id) {
  return Object.keys(doc.days).filter((k) => entries(doc, k).some((e) => (e.ex || []).includes(id))).sort().reverse();
}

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
    ...readingNow(doc).map((b) => ({ kind: 'book', book: b.id, name: bookLabel(b), tags: ['mental'], min: b.kind === 'podcast' ? 'Ten minutes of an episode' : 'Ten pages', full: 'A session with it, and a note on what you learned', s: score(['mental']) })),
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
