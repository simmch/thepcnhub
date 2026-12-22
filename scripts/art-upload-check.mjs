import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";

const env = Object.fromEntries(
  readFileSync(".env.local", "utf8")
    .split("\n")
    .filter((line) => line && !line.startsWith("#") && line.includes("="))
    .map((line) => {
      const at = line.indexOf("=");
      return [line.slice(0, at), line.slice(at + 1).replace(/^"|"$/g, "")];
    }),
);
const users = JSON.parse(readFileSync(".test-users.local", "utf8"));
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);

async function attempt(username, title) {
  const user = users.find((item) => item.username === username);
  const client = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const signed = await client.auth.signInWithPassword({ email: user.email, password: user.password });
  if (signed.error) return `${username}:signin-failed`;
  const path = `${user.id}/art-upload-check.png`;
  const uploaded = await client.storage.from("media").upload(path, png, {
    contentType: "image/png",
    upsert: true,
  });
  if (uploaded.error) return `${username}:storage-blocked`;
  const inserted = await client.from("artworks").insert({
    author_id: user.id,
    title,
    caption: "Temporary auth check",
    image_path: path,
    visibility: "public",
    status: "published",
  }).select("id").maybeSingle();
  if (inserted.error) {
    await client.storage.from("media").remove([path]);
    return `${username}:insert-blocked`;
  }
  return `${username}:allowed:${inserted.data.id}:${path}`;
}

console.log(await attempt("pcn_author_test", "PCN Author Test Art"));
console.log(await attempt("outsider_test", "Outsider should not publish art"));
