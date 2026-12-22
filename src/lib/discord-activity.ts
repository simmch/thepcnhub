import { createAdminClient, hasAdminClient } from "@/lib/supabase/admin";

const GUILD_ID = process.env.DISCORD_GUILD_ID ?? "543442011156643871";
const DISCORD_EPOCH = 1420070400000;
const CHAT_MESSAGE_TYPES = new Set([0, 19, 20, 21, 23]);
const TEXT_CHANNEL_TYPES = new Set([0, 5]);
const VOICE_CHANNEL_TYPES = new Set([2, 13]);
const THREAD_PARENT_TYPES = new Set([0, 5, 15, 16]);

type DiscordChannel = {
  id: string;
  type: number;
  last_message_id?: string | null;
  thread_metadata?: { archive_timestamp?: string | null };
};

type DiscordMessage = {
  id: string;
  type: number;
  timestamp: string;
  author?: { id?: string; bot?: boolean };
};

type ThreadList = {
  threads?: DiscordChannel[];
  has_more?: boolean;
};

function activityCutoff() {
  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - 12);
  return cutoff;
}

function snowflakeTime(id?: string | null) {
  if (!id) return 0;
  return Number(BigInt(id) >> BigInt(22)) + DISCORD_EPOCH;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function discordFetch<T>(path: string): Promise<{ status: number; data: T | null }> {
  const token = process.env.DISCORD_BOT_TOKEN;
  if (!token) return { status: 0, data: null };

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const response = await fetch(`https://discord.com/api/v10${path}`, {
      headers: { Authorization: `Bot ${token}` },
      cache: "no-store",
    });
    if (response.status === 429) {
      const body = (await response.json().catch(() => ({}))) as { retry_after?: number };
      await sleep(Math.ceil((body.retry_after ?? 1) * 1000) + 50);
      continue;
    }
    if (response.status === 403 || response.status === 404) {
      return { status: response.status, data: null };
    }
    if (!response.ok) {
      throw new Error(`Discord activity scan failed (${response.status}) on ${path}`);
    }
    return { status: response.status, data: (await response.json()) as T };
  }

  throw new Error(`Discord activity scan rate-limited on ${path}`);
}

async function listArchivedThreads(channelId: string, visibility: "public" | "private", cutoffMs: number) {
  const threads: DiscordChannel[] = [];
  let before: string | undefined;
  for (let page = 0; page < 50; page += 1) {
    const params = new URLSearchParams({ limit: "100" });
    if (before) params.set("before", before);
    const { data } = await discordFetch<ThreadList>(
      `/channels/${channelId}/threads/archived/${visibility}?${params.toString()}`,
    );
    const batch = data?.threads ?? [];
    if (!batch.length) break;
    for (const thread of batch) {
      const stamp = thread.thread_metadata?.archive_timestamp
        ? Date.parse(thread.thread_metadata.archive_timestamp)
        : snowflakeTime(thread.last_message_id);
      if (stamp >= cutoffMs || snowflakeTime(thread.last_message_id) >= cutoffMs) {
        threads.push(thread);
      }
    }
    const oldest = batch[batch.length - 1];
    const oldestStamp = oldest.thread_metadata?.archive_timestamp
      ? Date.parse(oldest.thread_metadata.archive_timestamp)
      : snowflakeTime(oldest.id);
    if (!data?.has_more || oldestStamp < cutoffMs) break;
    before = oldest.thread_metadata?.archive_timestamp ?? oldest.id;
  }
  return threads;
}

async function collectScanChannelIds(cutoffMs: number) {
  const { data: channels } = await discordFetch<DiscordChannel[]>(`/guilds/${GUILD_ID}/channels`);
  const ids = new Set<string>();

  for (const channel of channels ?? []) {
    if (TEXT_CHANNEL_TYPES.has(channel.type) || VOICE_CHANNEL_TYPES.has(channel.type)) {
      if (!channel.last_message_id || snowflakeTime(channel.last_message_id) >= cutoffMs) {
        ids.add(channel.id);
      }
    }
    if (THREAD_PARENT_TYPES.has(channel.type)) {
      const archivedPublic = await listArchivedThreads(channel.id, "public", cutoffMs);
      const archivedPrivate = await listArchivedThreads(channel.id, "private", cutoffMs);
      for (const thread of [...archivedPublic, ...archivedPrivate]) ids.add(thread.id);
    }
  }

  const { data: active } = await discordFetch<ThreadList>(`/guilds/${GUILD_ID}/threads/active`);
  for (const thread of active?.threads ?? []) {
    if (!thread.last_message_id || snowflakeTime(thread.last_message_id) >= cutoffMs) {
      ids.add(thread.id);
    }
  }

  return [...ids];
}

async function scanChannelActivity(channelId: string, cutoffMs: number, latest: Map<string, string>) {
  let before: string | undefined;
  for (let page = 0; page < 5000; page += 1) {
    const params = new URLSearchParams({ limit: "100" });
    if (before) params.set("before", before);
    const { data } = await discordFetch<DiscordMessage[]>(
      `/channels/${channelId}/messages?${params.toString()}`,
    );
    const batch = data ?? [];
    if (!batch.length) break;

    for (const message of batch) {
      const sentAt = Date.parse(message.timestamp);
      if (sentAt < cutoffMs) return;
      const authorId = message.author?.id;
      if (!authorId || message.author?.bot || !CHAT_MESSAGE_TYPES.has(message.type)) continue;
      const previous = latest.get(authorId);
      if (!previous || Date.parse(previous) < sentAt) {
        latest.set(authorId, message.timestamp);
      }
    }

    if (batch.length < 100) break;
    before = batch[batch.length - 1]?.id;
  }
}

export async function syncAwardActivityFromDiscord() {
  if (!process.env.DISCORD_BOT_TOKEN || !hasAdminClient()) {
    return { scanned: 0, active: 0, error: "Discord bot token or admin database key is missing." };
  }

  const cutoff = activityCutoff();
  const cutoffMs = cutoff.getTime();
  const channelIds = await collectScanChannelIds(cutoffMs);
  const latest = new Map<string, string>();

  for (const channelId of channelIds) {
    await scanChannelActivity(channelId, cutoffMs, latest);
  }

  const admin = createAdminClient();
  const syncedAt = new Date().toISOString();
  const rows = [...latest.entries()];

  for (const [discord_id, last_active_at] of rows) {
    const { error } = await admin
      .from("guild_members")
      .update({ last_active_at, activity_synced_at: syncedAt })
      .eq("discord_id", discord_id);
    if (error) throw new Error("Could not save award activity.");
  }

  await admin
    .from("guild_members")
    .update({ activity_synced_at: syncedAt })
    .neq("discord_id", "");

  return { scanned: channelIds.length, active: latest.size };
}

export function awardActivityCutoffIso() {
  return activityCutoff().toISOString();
}
