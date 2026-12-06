# You2

Daily practices toward the evolved version of yourself. Three layers: daily essentials
(meds, supplements, protein, sleep), anchors (morning light, back & core, the house reset,
the check-in), and the life: activities you log, each tagged with what it fed (physical,
mental, emotional, spiritual, joy, nature, capability). The week counts the days each tag
was fed, against weekly targets, instead of streaks. Projects with a finish line, books and podcasts with a learning
log, a training library (32 exercises, each with how, why and a source), a direct
coach, and "the Pivot": one concrete next thing at the moment after work when the couch
pulls hardest.

A single web page (installable on iPhone and PC, works offline) that syncs through the
same Supabase project as Circle. Paper design: ink on off-white, with seven muted tag
colors (rust: physical, ink blue: mental, plum: emotional, teal: spiritual, saffron: joy,
moss: nature, slate: capability) and a yellow highlighter for attention.

## Files

| File | What it is |
|---|---|
| `index.html` | The whole app: Today, Week, Future self, Settings |
| `supabase/functions/_shared/you2-core.js` | Anchors, the activity library, tags and weekly targets, projects, books & podcasts, the exercise library, the Pivot pick, the coach's lines, the sync merge. Shared by the app and the server |
| `supabase/functions/you2-notify/` | Notifications: morning, the Pivot, the check-in, meds |
| `supabase/you2.sql` | Database tables (all `you2_`), row-level security, the schedule |
| `config.js` | Supabase URL, publishable key, public notification key: all safe to publish |
| `sw.js`, `manifest.webmanifest`, `icons/` | Offline support and the Home Screen icon |

No personal data lives in this repository: your vision, entries and settings are in your
Supabase row, readable only by your login.

## Try it locally

```
python -m http.server 8137
```

Open http://127.0.0.1:8137 and choose "Use on this device only". Add `?now=2026-12-02T17:45`
to the address to see the app at another time of day (the Pivot appears from 30 minutes
before its time).

## Tests

```
deno test supabase/functions
```

## Setting it up

1. **Database.** Supabase → SQL Editor → New query: paste `supabase/you2.sql`, Run.
2. **Notification function.** From this folder:
   ```
   npx supabase login
   npx supabase functions deploy you2-notify --project-ref qiabotcewbolzzxxqyjc --no-verify-jwt
   ```
   It reuses Circle's secrets (`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `CRON_SECRET`); nothing new to set.
3. **Schedule.** Run the `cron.schedule('you2-notify', …)` lines at the end of `you2.sql`,
   with Circle's `CRON_SECRET` in place of `<CRON_SECRET>`.
4. **Publish.** Push to `main` of `michaelmcneil-lab/you2`; GitHub Pages (Settings → Pages →
   Deploy from branch `main`, folder `/`) serves https://michaelmcneil-lab.github.io/you2/.
5. **iPhone.** Open that address in Safari → Share → Add to Home Screen. Open it from the icon,
   sign in with your Circle login, then Settings → Turn on notifications → Send a test.
