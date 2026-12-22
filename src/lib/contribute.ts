import type { Profile } from "@/lib/types";

export function contributeAction(profile: Profile | null, kind: "stories" | "art") {
  const studio = kind === "art" ? "/studio#upload" : "/studio#story";
  if (!profile) {
    return {
      href: `/login?next=${encodeURIComponent(studio)}`,
      label: kind === "art" ? "Add art" : "Add a story",
    };
  }
  if (profile.is_author) {
    return {
      href: studio,
      label: kind === "art" ? "Add art" : "Add a story",
    };
  }
  return { href: "/me", label: "Request access" };
}
