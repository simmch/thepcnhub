---
name: "source-command-deploy-lightsail"
description: "Build PCN Hub and deploy it to the AWS Lightsail production instance"
---

# source-command-deploy-lightsail

Use this skill when the user asks to run the migrated source command `deploy-lightsail`.

## Command Template

# Deploy to Lightsail

Deploy the current working tree to production now.

1. From the repo root, run `bash deploy/lightsail.sh` with full permissions (SSH key, `.env.local`, and outbound network). Do not use a sandbox.
2. Never print, log, or paste secrets from `.env.local` or the server `.env`.
3. After the script exits 0, confirm `http://184.196.51.205/` returns HTTP 200.
4. Reply with the public URL and whether the health check passed. If it failed, include the script error and `systemctl status pcnhub` / journal excerpt with secrets redacted.

Host, key, and remote path live in `deploy/lightsail.conf`. Do not recreate the Lightsail instance, change voting, or publish award results as part of this command.
