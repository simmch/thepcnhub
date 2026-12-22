# PCN Hub

PCN Hub is the Party Chat Network archive and awards site. Members publish stories and art, readers rate and comment, and the guild votes in the **2026 PCN Awards**.

Live site: [http://184.196.51.205](http://184.196.51.205)

A custom domain, `thepcnhub.com`, is planned and is not attached yet.

## What you can do

| Who | Access |
| --- | --- |
| Guest | Read published stories and art, rate, comment, browse people, try the demo studio, and read the 2026 wrap-up |
| Signed-in Discord user | Everything a guest can do, plus a profile |
| Party Chat Network member | Vote in the awards, save favorites, and publish stories and art after Discord login |
| Signed-in non-member | Request publishing access from `/me` |
| Admin | Review access requests, feature work, and run the awards from `/admin` and `/admin/awards` |

Guild ID: `543442011156643871`

## Awards

Voting lives at [`/awards`](http://184.196.51.205/awards). Only PCN guild members can cast a ballot. Sign in with Discord, open the ballot, and submit before voting closes.

- Ballots autosave as you move through categories.
- After submit, the ballot locks.
- Practice ballot: [`/awards/vote/practice`](http://184.196.51.205/awards/vote/practice)
- Award-show preview with sample winners: [`/awards/demo`](http://184.196.51.205/awards/demo)
- Live results stay sealed until an admin publishes them.

Categories cover community and personality, comedy and chaos, gaming, D&D, and notable moments. Person categories take one member. Duo categories take two. Group categories take up to eight. Moment categories take written nominations.

Nominees must have chatted in the server, including voice-channel chat, in the last 12 months. Add `DISCORD_BOT_TOKEN`, enable the Server Members intent, and give the bot Read Message History so Hub can scan that activity. `node --experimental-websocket scripts/sync-award-activity.mjs` refreshes the eligible roster.

Admins set the voting window, add or remove categories, sync members, tally submitted ballots, and publish the wrap-up from `/admin/awards`.

## Stories and art

Studio is at `/studio`.

Story formats:

- Novel
- Light novel
- Short story
- Comic
- Manga
- Webtoon

A series holds the cover, details, arcs, and chapters, issues, or episodes. Comics, manga, and webtoons upload page images. Art uploads from the studio form.

Images go straight to Supabase Storage. PNG, JPG, GIF, WebP, and phone photos are accepted, up to 15 MB. Public pages load those files through signed URLs.

Public profiles are at `/u/[username]`. People search is at `/people`.

## Local setup

Requirements:

- Node.js 20 or newer. Node 22 is recommended for current `@supabase/supabase-js`.
- npm
- A Supabase project with Auth, Postgres, and a private `media` storage bucket
- A Discord application with OAuth enabled

1. Clone the repo and install dependencies.

```bash
git clone https://github.com/simmch/thepcnhub.git
cd thepcnhub
npm install
```

2. Copy the example env file and fill in the blanks.

```bash
cp .env.example .env.local
```

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Browser and server publishable key |
| `SUPABASE_SECRET_KEY` | Server-only key for signed media URLs, awards admin, and roster sync |
| `NEXT_PUBLIC_SITE_URL` | Public origin, such as `http://localhost:3000` |
| `DISCORD_GUILD_ID` | Party Chat Network guild ID |
| `DISCORD_BOOTSTRAP_ADMIN_IDS` | Optional comma-separated Discord user IDs that become Hub admins on login |
| `DISCORD_BOT_TOKEN` | Bot token for guild roster and chat-activity scans |

3. In the Supabase dashboard, enable Discord as an Auth provider. Put the Discord client ID and secret there.

4. In the Discord developer portal:

- Enable the `identify`, `guilds`, and `guilds.members.read` scopes
- Set the OAuth redirect URL to `https://<project-ref>.supabase.co/auth/v1/callback`
- Add the site origin to the Discord redirect list used by Hub, including the local origin while developing

5. Start the app.

```bash
npm run dev
```

The default Next.js dev server is [http://localhost:3000](http://localhost:3000).

Useful scripts:

```bash
npm run build
npm run start
npm run lint
```

On Node 20, Supabase scripts need `--experimental-websocket`.

## Auth and publishing

Discord login is handled by Supabase Auth. `/auth/callback` exchanges the PKCE code, then checks guild membership.

- Guild members are marked `is_guild_member` and `is_author`.
- Non-members keep author access only after an approved request.
- Studio requires author access.
- Row Level Security keeps inserts tied to the signed-in author.
- Storage uploads must land in the author's own folder in the private `media` bucket.

Guests can still read public work. Password-locked stories and art ask for the password before the signed media URL is shown.

## Deploy

Production currently runs on AWS Lightsail behind nginx.

- App directory: `/opt/pcnhub`
- Process: `pcnhub.service`
- Reverse proxy: nginx on port 80
- Deploy script: `bash deploy/lightsail.sh`

The deploy script builds a Next.js standalone app, copies it to the instance, installs nginx config, restarts the service, and checks that the site returns 200. It expects `.env.local` and the SSH key named in `deploy/lightsail.conf`. Do not commit `.env.local`, bot tokens, or SSH keys.

`NEXT_PUBLIC_SITE_URL` is set to the Lightsail site URL during deploy so Discord login returns to the live origin.

## Project layout

```
src/app/                 App Router pages and server actions
src/components/          UI, ballot, studio, and reader components
src/lib/                 Supabase clients, awards helpers, uploads, Discord sync
src/content/             2026 wrap-up copy
public/                  Static images and demo art
scripts/                 Roster sync and local checks
deploy/                  Lightsail, nginx, and systemd files
```

Main routes:

- `/` home
- `/stories`, `/stories/[slug]`, `/stories/[slug]/[nodeId]`
- `/art`, `/art/[id]`
- `/awards`, `/awards/vote`, `/awards/results`, `/awards/wrap-up`
- `/wrap-up` year recap
- `/people`, `/u/[username]`
- `/studio`, `/studio/stories/[id]`
- `/login`, `/me`, `/notifications`
- `/admin`, `/admin/awards`

## License

MIT. See [LICENSE](LICENSE).
