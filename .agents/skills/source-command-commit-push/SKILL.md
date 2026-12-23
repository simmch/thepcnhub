---
name: "source-command-commit-push"
description: "Record the current work in the changelog, commit every safe file, and push to the repo"
---

# source-command-commit-push

Use this skill when the user asks to run the migrated source command `commit-push`.

## Command Template

# Commit and push

Save the current working tree to the repo now.

1. From the repo root, run `git status`, `git diff`, and `git log -8 --oneline` in parallel. Also list untracked files.
2. Summarize **all** uncommitted work, not only the latest request. Write that summary into `CHANGELOG.md` at the top, under a dated heading. If `CHANGELOG.md` does not exist, create it. Keep older entries.
3. Never stage or commit secrets: `.env`, `.env.local`, the server `.env`, `.test-users.local`, keys, or credential files. If one of those is untracked or modified, leave it out and say so.
4. Stage every other current file with `git add -A`. Do not update git config. Do not skip hooks.
5. Commit with a 1–2 sentence message that covers the whole batch of work and why it landed. Pass the message with a HEREDOC.
6. Push the current branch to its remote. Use `git push -u origin HEAD` if the branch has no upstream. Do not force push.
7. Run `git status` after the push. Reply with the commit message, the changelog heading, and whether the push succeeded.

If there is nothing to commit and nothing new for the changelog, do not create an empty commit. If the commit fails because of a hook, fix the issue and create a new commit. Do not amend unless the usual amend rules are already met.
