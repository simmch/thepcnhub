import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export async function getGuestId() {
  const store = await cookies();
  return store.get("pcn_guest")?.value ?? null;
}

export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  return (profile as Profile | null) ?? null;
}

export async function isUnlocked(kind: "work" | "artwork", id: number) {
  const store = await cookies();
  return store.get(`unlock_${kind}_${id}`)?.value === "1";
}
