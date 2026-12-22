import Link from "next/link";
import { redirect } from "next/navigation";
import { requestAuthorship, signOut } from "@/app/actions";
import { UserAvatar } from "@/components/user-avatar";
import { getCurrentProfile } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export default async function MePage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  const supabase = await createClient();
  const { data: request } = await supabase
    .from("authorship_requests")
    .select("*")
    .eq("user_id", profile.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { data: favorites } = await supabase.from("favorites").select("*").eq("user_id", profile.id);

  return (
    <div className="mx-auto max-w-2xl space-y-6 wrap-anywhere">
      <header className="studio-banner flex flex-col items-start gap-5">
        <UserAvatar name={profile.display_name} avatarUrl={profile.avatar_url} size="lg" />
        <div className="min-w-0">
          <h1 className="serif text-5xl">{profile.display_name}</h1>
          <p className="mt-2 text-[var(--muted)]">@{profile.username}</p>
        </div>
      </header>
      <div className="card space-y-2 p-5">
        <p>Guild member: {profile.is_guild_member ? "Yes" : "No"}</p>
        <p>Author: {profile.is_author ? "Yes" : "No"}</p>
        <p>Admin: {profile.is_admin ? "Yes" : "No"}</p>
        <p>Favorites: {favorites?.length ?? 0}</p>
      </div>
      {profile.is_guild_member || profile.is_author || profile.is_admin ? (
        <nav aria-label="Account shortcuts" className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {profile.is_guild_member ? <Link href="/awards/vote" className="btn">Open awards ballot</Link> : null}
          {profile.is_author ? <Link href="/studio" className="btn btn-ghost">Open studio</Link> : null}
          <Link href={`/u/${profile.username}`} className="btn btn-ghost">View public profile</Link>
          {profile.is_admin ? <Link href="/admin" className="btn btn-ghost">Open admin</Link> : null}
        </nav>
      ) : (
        <Link href={`/u/${profile.username}`} className="btn btn-ghost">View public profile</Link>
      )}
      {!profile.is_author ? (
        <form action={requestAuthorship} className="card space-y-3 p-5">
          <h2 className="serif text-2xl">Request access</h2>
          <p className="text-sm text-[var(--muted)]">
            {profile.is_guild_member
              ? "Party Chat Network members can publish stories and art. Use this if studio is not open yet."
              : request
                ? `Latest request: ${request.status}`
                : "You are not in the Party Chat Network server. Request access to upload stories and art."}
          </p>
          <label className="block text-sm" htmlFor="authorship-message">What do you want to share?</label>
          <textarea className="input min-h-24" id="authorship-message" name="message" />
          <button className="btn" type="submit">{profile.is_guild_member ? "Open publishing" : "Send request"}</button>
        </form>
      ) : null}
      <form action={signOut}>
        <button className="btn btn-ghost" type="submit">Sign out</button>
      </form>
    </div>
  );
}
