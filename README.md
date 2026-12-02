# You2

Daily practices toward the evolved version of yourself: physical, mental, emotional and
spiritual. Weekly targets instead of streaks, a minimum version of every practice, a
direct coach, and "the Pivot": one concrete next action at the moment after work when
the couch pulls hardest.

A single web page (installable on iPhone and PC, works offline) that syncs through the
same Supabase project as Circle. Paper design: ink on off-white, with five muted accents
(rust: physical, ink blue: mental, plum: emotional, moss: spiritual, ochre: attention).

## Files

| File | What it is |
|---|---|
| `index.html` | The whole app: Today, Week, Future self |
| `supabase/functions/_shared/you2-core.js` | The practices, weekly targets, the Pivot pick, the coach's lines, the sync merge. Shared by the app and the server |
| `supabase/functions/you2-notify/` | Notifications: Morning Hour, the Pivot, the check-in |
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
   sign in with your Circle login, then Future self → Turn on notifications → Send a test.
