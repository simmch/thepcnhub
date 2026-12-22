import Link from "next/link";
import { UserIdentity } from "@/components/user-avatar";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "People" };

function safeTerm(value: string) {
  return value.replace(/[%(),]/g, " ").trim().slice(0, 80);
}

export default async function PeoplePage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const term = safeTerm(q ?? "");
  const supabase = await createClient();
  let query = supabase
    .from("profiles")
    .select("username, display_name, avatar_url, bio")
    .order("display_name")
    .limit(60);
  if (term) query = query.or(`username.ilike.%${term}%,display_name.ilike.%${term}%`);
  const { data } = await query;
  const people = data ?? [];

  return (
    <div className="mx-auto grid max-w-3xl gap-8">
      <header>
        <p className="eyebrow">Party Chat Network</p>
        <h1 className="serif mt-3 text-5xl md:text-7xl">People</h1>
        <p className="mt-3 max-w-prose text-[var(--muted)]">Search a name to open that person’s public profile, stories, and art.</p>
      </header>
      <form className="flex flex-col gap-3 sm:flex-row" action="/people">
        <label className="sr-only" htmlFor="people-search">Search people</label>
        <input
          className="input min-w-0 flex-1"
          id="people-search"
          name="q"
          type="search"
          defaultValue={term}
          placeholder="Search by name or username"
        />
        <button className="btn" type="submit">Search</button>
      </form>
      {people.length === 0 ? <p className="text-[var(--muted)]">No people match that search.</p> : null}
      <ul className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
        {people.map((person) => (
          <li key={person.username}>
            <Link href={`/u/${person.username}`} className="flex items-center gap-4 py-4 hover:text-[var(--gold)]">
              <UserIdentity name={person.display_name} avatarUrl={person.avatar_url} size="md" />
              <span className="text-sm text-[var(--muted)]">@{person.username}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
