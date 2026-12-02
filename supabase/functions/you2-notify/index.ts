// You2's notifications (Supabase Edge Function).
//
// Called every 5 minutes by a database schedule (pg_cron), with X-Cron-Secret. For each
// person with You2 settings, at their local times it sends, at most once a day each:
//   - Morning Hour: today's workout focus and the first step;
//   - the Pivot: the one practice this week needs most, or the future-self reminder
//     when the week is slipping;
//   - the evening check-in, unless it's already done.
// Messages go to every device that turned notifications on (you2_push_subscriptions).
// The decisions come from ../_shared/you2-core.js, the same code the app runs.
//
// The app also calls it, signed in, with { action: "test" }.

import { createClient } from "npm:@supabase/supabase-js@2.117.3";
import webpush from "npm:web-push@3.6.7";
import * as Y from "../_shared/you2-core.js";
import { APP_URL, checkinMessage, medsMessage, morningMessage, type Payload, pivotMessage } from "./messages.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const CRON_SECRET = Deno.env.get("CRON_SECRET") ?? "";
const VAPID_PUBLIC = Deno.env.get("VAPID_PUBLIC_KEY") ?? "";
const VAPID_PRIVATE = Deno.env.get("VAPID_PRIVATE_KEY") ?? "";
const WINDOW_MIN = 45; // a notification more than 45 minutes late is skipped for the day

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
if (VAPID_PUBLIC && VAPID_PRIVATE) webpush.setVapidDetails(APP_URL, VAPID_PUBLIC, VAPID_PRIVATE);

type Settings = {
  user_id: string; time_zone: string;
  morning_time: string; pivot_time: string; checkin_time: string;
  morning_on: boolean; pivot_on: boolean; checkin_on: boolean;
  last_morning: string | null; last_pivot: string | null; last_checkin: string | null;
  // Added by meds.sql; absent until it has run, and then the meds reminder is simply skipped.
  meds_time?: string; meds_on?: boolean; last_meds?: string | null;
};

function local(tz: string, at = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(at).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hm: `${p.hour}:${p.minute}` };
}
const toMin = (hm: string) => { const [h, m] = hm.split(":").map(Number); return h * 60 + m; };
const due = (hm: string, at: string) => toMin(hm) >= toMin(at) && toMin(hm) < toMin(at) + WINDOW_MIN;

async function push(userId: string, payload: Payload) {
  const { data: subs } = await admin.from("you2_push_subscriptions").select("id, endpoint, p256dh, auth").eq("user_id", userId);
  let sent = 0;
  for (const s of subs ?? []) {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(payload), { TTL: 3600 });
      sent++;
    } catch (err) {
      const status = (err as { statusCode?: number }).statusCode;
      if (status === 404 || status === 410) await admin.from("you2_push_subscriptions").delete().eq("id", s.id);
      else console.error("push failed", status, err);
    }
  }
  return sent;
}

async function loadDoc(userId: string) {
  const { data } = await admin.from("you2_data").select("data").eq("user_id", userId).maybeSingle();
  return Y.normalize(data?.data ?? {});
}

async function runUser(s: Settings) {
  const { date, hm } = local(s.time_zone);
  const sent: string[] = [];
  const kinds = [
    { key: "morning", on: s.morning_on, at: s.morning_time, last: s.last_morning, make: morningMessage },
    { key: "pivot", on: s.pivot_on, at: s.pivot_time, last: s.last_pivot, make: pivotMessage },
    { key: "checkin", on: s.checkin_on, at: s.checkin_time, last: s.last_checkin, make: checkinMessage },
    { key: "meds", on: !!s.meds_on && !!s.meds_time, at: s.meds_time ?? "", last: s.last_meds ?? null, make: medsMessage },
  ] as const;
  let doc: ReturnType<typeof Y.normalize> | null = null;
  for (const k of kinds) {
    if (!k.on || k.last === date || !due(hm, k.at)) continue;
    doc ??= await loadDoc(s.user_id);
    const msg = k.make(doc, date);
    if (msg) await push(s.user_id, msg);
    // Mark it handled even when there was nothing to say, so it isn't re-checked all evening.
    await admin.from("you2_settings").update({ [`last_${k.key}`]: date }).eq("user_id", s.user_id);
    if (msg) sent.push(k.key);
  }
  return { sent };
}

Deno.serve(async (req) => {
  try {
    return await handle(req);
  } catch (err) {
    console.error("you2-notify failed", err);
    return json({ error: `Something went wrong on You2's server: ${err instanceof Error ? err.message : String(err)}`.slice(0, 400) }, 500);
  }
});

async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "Use POST" }, 405);

  if (CRON_SECRET && req.headers.get("x-cron-secret") === CRON_SECRET) {
    const { data: all } = await admin.from("you2_settings").select("*");
    const results = [];
    for (const s of (all ?? []) as Settings[]) {
      try { results.push({ user: s.user_id.slice(0, 8), ...(await runUser(s)) }); }
      catch (err) { console.error("run failed", s.user_id, err); }
    }
    return json({ ok: true, results });
  }

  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const asUser = createClient(SUPABASE_URL, req.headers.get("apikey") ?? ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: { user } } = await asUser.auth.getUser(token);
  if (!user) return json({ error: "Not signed in" }, 401);
  let body;
  try { body = await req.json(); } catch { body = {}; }
  if (body.action === "test") {
    const sent = await push(user.id, { title: "You2 notifications are on", body: "Morning Hour, the Pivot and your check-in will arrive here.", url: APP_URL, tag: "test" });
    return json({ sent });
  }
  return json({ error: "Unknown action" }, 400);
}
