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
const outsider = users.find((user) => user.username === "outsider_test");
const client = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const signed = await client.auth.signInWithPassword({ email: outsider.email, password: outsider.password });
if (signed.error) {
  console.log("signin-failed");
  process.exit(1);
}
const inserted = await client.from("works").insert({
  author_id: outsider.id,
  title: "Outsider should not publish",
  slug: "outsider-should-not-publish",
  format: "novel",
});
console.log(inserted.error ? "blocked" : "allowed");
if (!inserted.error) {
  await client.from("works").delete().eq("slug", "outsider-should-not-publish");
}
