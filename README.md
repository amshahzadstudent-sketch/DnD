# DnD Pickleball

React + Vite app with a Supabase-backed live board. Organizers sign in to manage the board; players open the read-only display at `/?tv=1`.

## First-time setup

1. Run the SQL in `supabase-setup.sql` in Supabase Dashboard → SQL Editor.
2. In Supabase → Authentication → Providers, make sure Email is enabled.
3. In Supabase → Authentication → URL Configuration, add your deployed site URL to the allowed redirect URLs.
4. Copy `.env.example` to `.env`, then set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` using your Supabase Project URL and publishable key. Do not use a service-role or secret key in this frontend.
5. Run `npm install`, then `npm run dev`.
6. Open the app, create your organizer account, confirm your email if requested, then sign in.
7. Deploy to Vercel and add the same two Vite environment variables under Project Settings → Environment Variables. Redeploy after adding them.
8. In the signed-in organizer dashboard, click **Show player QR code**. The QR points to the current website URL plus `/?tv=1`. Use the deployed website when sharing with players; a localhost QR only works on the computer running the app.

## Commands

```bash
npm install
npm run dev
npm run build
```

The QR image is loaded from QRServer when the QR dialog opens, so the organizer device needs internet access. The player display reads the public board; only signed-in organizers can write. Disable public sign-ups after creating your organizer account if you want to restrict organizer access (Supabase → Authentication → Settings).

## Recent queue and TV display updates
- The TV display now shows the players currently assigned to each Open Play court and shows the active Challenge Court matchup on its selected court.
- When a Challenge Court team loses a completed match/series, its players are returned to the end of the Open Play queue automatically. The losing team is removed from the Challenge Court team queue; the winning team continues through the Challenge Court flow.
