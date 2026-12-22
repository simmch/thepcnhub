import type { SupabaseClient } from "@supabase/supabase-js";
import type { GuildMember } from "@/lib/awards";
import { awardActivityCutoffIso } from "@/lib/discord-activity";
import { discordCustomAvatarUrl } from "@/lib/discord-avatar";
import { createAdminClient, hasAdminClient } from "@/lib/supabase/admin";

const GUILD_ID = process.env.DISCORD_GUILD_ID ?? "543442011156643871";

type DiscordMember = {
  nick?: string | null;
  user?: {
    id: string;
    username: string;
    global_name?: string | null;
    avatar?: string | null;
    bot?: boolean;
  };
};

function avatarUrl(userId: string, avatar?: string | null) {
  if (!avatar) return null;
  return discordCustomAvatarUrl(userId, avatar);
}

export function hasDiscordBot() {
  return Boolean(process.env.DISCORD_BOT_TOKEN);
}

export async function loadAllGuildMembers(supabase: Pick<SupabaseClient, "from">) {
  const pageSize = 1000;
  const members: GuildMember[] = [];
  for (let from = 0; from < 20000; from += pageSize) {
    const { data, error } = await supabase
      .from("guild_members")
      .select("discord_id, username, display_name, avatar_url")
      .eq("is_bot", false)
      .gte("last_active_at", awardActivityCutoffIso())
      .order("display_name")
      .range(from, from + pageSize - 1);
    if (error) break;
    members.push(...(data ?? []));
    if (!data || data.length < pageSize) break;
  }
  return members;
}

export async function syncGuildMembersFromHub() {
  if (!hasAdminClient()) return { synced: 0 };
  const admin = createAdminClient();
  const { data: profiles } = await admin
    .from("profiles")
    .select("id, discord_id, username, display_name, avatar_url")
    .eq("is_guild_member", true);

  const rows = (profiles ?? []).map((profile) => ({
    discord_id: profile.discord_id || `hub:${profile.id}`,
    username: profile.username,
    display_name: profile.display_name,
    avatar_url: profile.avatar_url,
    is_bot: false,
    source: "hub",
    synced_at: new Date().toISOString(),
  }));

  if (rows.length) {
    await admin.from("guild_members").upsert(rows, { onConflict: "discord_id" });
  }
  return { synced: rows.length };
}

export async function syncGuildMembersFromDiscord() {
  const token = process.env.DISCORD_BOT_TOKEN;
  if (!token || !hasAdminClient()) {
    const hub = await syncGuildMembersFromHub();
    return { source: "hub" as const, synced: hub.synced, bot: false };
  }

  const members: DiscordMember[] = [];
  let after = "0";
  for (let page = 0; page < 20; page += 1) {
    const url = new URL(`https://discord.com/api/v10/guilds/${GUILD_ID}/members`);
    url.searchParams.set("limit", "1000");
    url.searchParams.set("after", after);
    const response = await fetch(url, {
      headers: { Authorization: `Bot ${token}` },
      cache: "no-store",
    });
    if (!response.ok) {
      const hub = await syncGuildMembersFromHub();
      return { source: "hub" as const, synced: hub.synced, bot: false, error: `Discord member sync failed (${response.status}).` };
    }
    const batch = (await response.json()) as DiscordMember[];
    members.push(...batch);
    if (batch.length < 1000) break;
    after = batch[batch.length - 1]?.user?.id ?? after;
  }

  const admin = createAdminClient();
  const rows = members
    .filter((member) => member.user?.id && !member.user.bot)
    .map((member) => ({
      discord_id: member.user!.id,
      username: member.user!.username,
      display_name: member.nick || member.user!.global_name || member.user!.username,
      avatar_url: avatarUrl(member.user!.id, member.user!.avatar),
      is_bot: false,
      source: "discord",
      synced_at: new Date().toISOString(),
    }));

  if (rows.length) {
    await admin.from("guild_members").upsert(rows, { onConflict: "discord_id" });
  }
  await syncGuildMembersFromHub();
  return { source: "discord" as const, synced: rows.length, bot: true };
}
