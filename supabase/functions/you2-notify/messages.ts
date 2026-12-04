// What each notification says. Kept apart from index.ts so it can be tested.
import * as Y from "../_shared/you2-core.js";

export const APP_URL = "https://michaelmcneil-lab.github.io/you2/";
export type Payload = { title: string; body: string; url: string; tag: string };
type Doc = ReturnType<typeof Y.normalize>;

export function morningMessage(doc: Doc, today: string): Payload {
  const w = Y.workoutFor(doc, today);
  const back = Y.recentBack(doc, today).filter((v: number) => v >= 3).length;
  return {
    title: `Morning · ${w.name} day`,
    body: back >= 3 ? `Back has been sore ${back} of the last 5 days. Lights on, back & core first: 10 minutes.`
      : `Lights on, then back & core: 10 minutes. After that, ${Y.lc(w.name)} if you choose.`,
    url: `${APP_URL}#morning`, tag: "morning",
  };
}
export function pivotMessage(doc: Doc, today: string): Payload | null {
  const d = Y.day(doc, today);
  if (d.pivot === "couch" || d.pivotDone) return null; // already decided tonight
  if (Y.hardStretch(doc, today)) {
    return { title: "The Pivot", body: "Hard week. Just the smallest thing: 10 minutes of NSDR, lying down. That counts.", url: `${APP_URL}#pivot`, tag: "pivot" };
  }
  const pick = Y.pivotPick(doc, today);
  if (!pick) return null; // every part of you is fed for the week, or today
  const f = pick.first;
  const off = Y.offTrack(doc, today);
  if (off.off) {
    const why = String(doc.vision.why || "").trim().split(/(?<=[.!?])\s/).slice(-1)[0];
    return {
      title: "Your future self",
      body: `${why ? `“${why}” ` : "The week is slipping. "}One move gets it back in reach: ${Y.lc(f.name)}. Even ${Y.lc(f.min)}.`,
      url: `${APP_URL}#pivot`, tag: "pivot",
    };
  }
  const hungry = pick.hungry.map((x: { tag: string }) => Y.TAGS[x.tag as keyof typeof Y.TAGS].label);
  const str = pick.strength;
  const reason = (f as { why?: string }).why === "strength" && str ? `Strength day, ${str.done} of ${str.target} this week.`
    : hungry.length ? `${hungry.join(" and ")} ${hungry.length === 1 ? "needs" : "need"} feeding this week.` : "";
  return {
    title: `The Pivot · ${f.name}`,
    body: `${reason ? reason + " " : ""}Start small: ${Y.lc(f.min)}.${pick.second ? ` Or ${Y.lc(pick.second.name)}.` : ""}`,
    url: `${APP_URL}#pivot`, tag: "pivot",
  };
}
export function checkinMessage(doc: Doc, today: string): Payload | null {
  if (Y.day(doc, today).checkin?.mood) return null;
  return { title: "60-second check-in", body: "Mood, energy, back, one win. Then lights out on time.", url: `${APP_URL}#checkin`, tag: "checkin" };
}

// Meds: names never appear in the notification (it shows on the lock screen).
export function medsMessage(doc: Doc, today: string): Payload | null {
  const m = Y.medsStatus(doc, today);
  if (!m.total || m.all) return null;
  const left = m.total - m.taken;
  return {
    title: "Meds",
    body: m.taken ? `${left} of ${m.total} not logged yet today.` : `Not logged yet today. Tap to tick them off.`,
    url: `${APP_URL}#meds`, tag: "meds",
  };
}
