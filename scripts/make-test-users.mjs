import { createClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const env = Object.fromEntries(
  readFileSync(".env.local", "utf8")
    .split("\n")
    .filter((line) => line && !line.startsWith("#") && line.includes("="))
    .map((line) => {
      const at = line.indexOf("=");
      return [line.slice(0, at), line.slice(at + 1).replace(/^"|"$/g, "")];
    }),
);

const url = env.NEXT_PUBLIC_SUPABASE_URL;
const secret = env.SUPABASE_SECRET_KEY;
if (!url || !secret) {
  console.error("missing supabase admin env");
  process.exit(1);
}

const admin = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
const users = [
  {
    email: "pcn-author-test@example.com",
    username: "pcn_author_test",
    display_name: "PCN Author Test",
    is_guild_member: true,
    is_author: true,
  },
  {
    email: "outsider-test@example.com",
    username: "outsider_test",
    display_name: "Outsider Test",
    is_guild_member: false,
    is_author: false,
  },
];

const saved = [];
for (const user of users) {
  const password = randomBytes(18).toString("base64url");
  const listed = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
  if (listed.error) throw listed.error;
  const existing = listed.data.users.find((item) => item.email === user.email);
  let id = existing?.id;
  if (existing) {
    const updated = await admin.auth.admin.updateUserById(existing.id, { password, email_confirm: true });
    if (updated.error) throw updated.error;
  } else {
    const created = await admin.auth.admin.createUser({
      email: user.email,
      password,
      email_confirm: true,
      user_metadata: { full_name: user.display_name },
    });
    if (created.error) throw created.error;
    id = created.data.user.id;
  }
  const profile = await admin.from("profiles").update({
    username: user.username,
    display_name: user.display_name,
    is_guild_member: user.is_guild_member,
    is_author: user.is_author,
    is_admin: false,
  }).eq("id", id);
  if (profile.error) throw profile.error;
  saved.push({ email: user.email, password, username: user.username, id });
}

writeFileSync(".test-users.local", JSON.stringify(saved, null, 2));
console.log(saved.map((user) => user.username).join(","));
