# Standing constraints

These rules stay in force unless the owner explicitly lifts them.

## Product

- PCN Hub is the Party Chat Network archive and awards site.
- Discord guild: `543442011156643871`.
- Supabase project ref: `qynduxcrhknwearwpqjx`.
- Live domain: `http://thepcnhub.com`. Lightsail IP `http://184.196.51.205` still serves the same app.
- Series publishing stays. One-shots are an additional path, not a replacement.

## Awards and live data

- Do not change the live voting window, close voting, tally, reveal, or publish award results unless asked.
- `results_public` stays false unless asked.
- Do not leak live vote tallies while voting is open.
- Do not delete real award categories.
- Do not read or report nominee choices from submitted ballots.

## Secrets and test accounts

- Never print secrets from `.env.local`, the server `.env`, or `.test-users.local`.
- Fake users `pcn_author_test` and `outsider_test` exist for local login. Credentials stay in gitignored `.test-users.local`.
- Do not ship a production test-login route. A previous `/auth/test-login` leaked because production sat behind nginx and the credentials file was copied to the server.
- Local test server used in earlier checks: `http://127.0.0.1:3311`. Cookies set on `127.0.0.1` are not sent to `localhost`.

## Deploy and git

- Do not commit unless asked.
- Do not recreate the Lightsail instance.
- `/deploy-lightsail` runs `bash deploy/lightsail.sh` and must not change voting.
- After publish tests on the shared database, unpublish or delete the test work so it does not stay public.

## Review bar

- Riku scores finished work from 1 to 100.
- Do not treat the work as complete below 95 unless the owner lowers the bar.
- If the score is short, write the issues down and send the work back.
- Sakura tests the actual flows, including signed-in author paths.
