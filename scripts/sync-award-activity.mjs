import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const env = {};
for (const line of readFileSync(resolve(".env.local"), "utf8").split("\n")) {
  if (!line || line.startsWith("#") || !line.includes("=")) continue;
  const index = line.indexOf("=");
  env[line.slice(0, index).trim()] = line.slice(index + 1).trim().replace(/^['"]|['"]$/g, "");
}

const token = env.DISCORD_BOT_TOKEN;
const guildId = env.DISCORD_GUILD_ID || "543442011156643871";
const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = env.SUPABASE_SECRET_KEY;
if (!token || !supabaseUrl || !supabaseKey) {
  console.error("Missing Discord or Supabase credentials.");
  process.exit(1);
}

const DISCORD_EPOCH = 1420070400000;
const CHAT_MESSAGE_TYPES = new Set([0, 19, 20, 21, 23]);
const TEXT_CHANNEL_TYPES = new Set([0, 5]);
const VOICE_CHANNEL_TYPES = new Set([2, 13]);
const THREAD_PARENT_TYPES = new Set([0, 5, 15, 16]);

const cutoff = new Date();
cutoff.setMonth(cutoff.getMonth() - 12);
const cutoffMs = cutoff.getTime();

function snowflakeTime(id) {
  if (!id) return 0;
  return Number(BigInt(id) >> 22n) + DISCORD_EPOCH;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function discordFetch(path) {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const response = await fetch(`https://discord.com/api/v10${path}`, {
      headers: { Authorization: `Bot ${token}` },
    });
    if (response.status === 429) {
      const body = await response.json().catch(() => ({}));
      await sleep(Math.ceil((body.retry_after ?? 1) * 1000) + 50);
      continue;
    }
    if (response.status === 403 || response.status === 404) return null;
    if (!response.ok) throw new Error(`Discord ${response.status} on ${path}`);
    return response.json();
  }
  throw new Error(`Rate limited on ${path}`);
}

async function listArchivedThreads(channelId, visibility) {
  const threads = [];
  let before;
  for (let page = 0; page < 50; page += 1) {
    const params = new URLSearchParams({ limit: "100" });
    if (before) params.set("before", before);
    const data = await discordFetch(`/channels/${channelId}/threads/archived/${visibility}?${params}`);
    const batch = data?.threads ?? [];
    if (!batch.length) break;
    for (const thread of batch) {
      const stamp = thread.thread_metadata?.archive_timestamp
        ? Date.parse(thread.thread_metadata.archive_timestamp)
        : snowflakeTime(thread.last_message_id);
      if (stamp >= cutoffMs || snowflakeTime(thread.last_message_id) >= cutoffMs) threads.push(thread);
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

async function collectScanChannelIds() {
  const channels = (await discordFetch(`/guilds/${guildId}/channels`)) ?? [];
  const ids = new Set();
  for (const channel of channels) {
    if (TEXT_CHANNEL_TYPES.has(channel.type) || VOICE_CHANNEL_TYPES.has(channel.type)) {
      if (!channel.last_message_id || snowflakeTime(channel.last_message_id) >= cutoffMs) ids.add(channel.id);
    }
    if (THREAD_PARENT_TYPES.has(channel.type)) {
      const archivedPublic = await listArchivedThreads(channel.id, "public");
      const archivedPrivate = await listArchivedThreads(channel.id, "private");
      for (const thread of [...archivedPublic, ...archivedPrivate]) ids.add(thread.id);
    }
  }
  const active = await discordFetch(`/guilds/${guildId}/threads/active`);
  for (const thread of active?.threads ?? []) {
    if (!thread.last_message_id || snowflakeTime(thread.last_message_id) >= cutoffMs) ids.add(thread.id);
  }
  return [...ids];
}

async function scanChannelActivity(channelId, latest) {
  let before;
  for (let page = 0; page < 5000; page += 1) {
    const params = new URLSearchParams({ limit: "100" });
    if (before) params.set("before", before);
    const batch = (await discordFetch(`/channels/${channelId}/messages?${params}`)) ?? [];
    if (!batch.length) break;
    for (const message of batch) {
      const sentAt = Date.parse(message.timestamp);
      if (sentAt < cutoffMs) return;
      const authorId = message.author?.id;
      if (!authorId || message.author?.bot || !CHAT_MESSAGE_TYPES.has(message.type)) continue;
      const previous = latest.get(authorId);
      if (!previous || Date.parse(previous) < sentAt) latest.set(authorId, message.timestamp);
    }
    if (batch.length < 100) break;
    before = batch[batch.length - 1]?.id;
  }
}

async function supabase(path, options = {}) {
  const response = await fetch(`${supabaseUrl}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
      ...(options.headers ?? {}),
    },
  });
  if (!response.ok) {
    throw new Error(`Supabase ${response.status}: ${await response.text()}`);
  }
}

const channelIds = await collectScanChannelIds();
console.log(`Scanning ${channelIds.length} channels/threads since ${cutoff.toISOString()}`);
const latest = new Map();
let scanned = 0;
for (const channelId of channelIds) {
  await scanChannelActivity(channelId, latest);
  scanned += 1;
  if (scanned % 10 === 0 || scanned === channelIds.length) {
    console.log(`Scanned ${scanned}/${channelIds.length}, active authors ${latest.size}`);
  }
}

const syncedAt = new Date().toISOString();
for (const [discordId, lastActiveAt] of latest.entries()) {
  await supabase(`guild_members?discord_id=eq.${encodeURIComponent(discordId)}`, {
    method: "PATCH",
    body: JSON.stringify({ last_active_at: lastActiveAt, activity_synced_at: syncedAt }),
  });
}
await supabase("guild_members?discord_id=neq.", {
  method: "PATCH",
  body: JSON.stringify({ activity_synced_at: syncedAt }),
});

console.log(JSON.stringify({ scanned: channelIds.length, active: latest.size, cutoff: cutoff.toISOString() }));
