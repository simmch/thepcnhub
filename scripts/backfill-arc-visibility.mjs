import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

function loadEnv(path) {
  const env = {};
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const match = line.match(/^([^#=]+)=(.*)$/);
    if (!match) continue;
    env[match[1].trim()] = match[2].trim().replace(/^['"]|['"]$/g, "");
  }
  return env;
}

function sortNodes(nodes) {
  return [...nodes].sort((a, b) => a.sort_order - b.sort_order);
}

const env = loadEnv(".env.local");
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const secret = env.SUPABASE_SECRET_KEY;
if (!url || !secret) {
  console.log(JSON.stringify({ ok: false, reason: "missing server env names" }));
  process.exit(1);
}

const admin = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
const works = await admin.from("works").select("id, slug, status").eq("status", "published");
if (works.error) {
  console.log(JSON.stringify({ ok: false, reason: "works query failed" }));
  process.exit(1);
}

const publishedWorks = works.data ?? [];
let arcsSeen = 0;
let draftArcsSeen = 0;
let arcsNeedingPublish = 0;
let arcsUpdated = 0;
let updateErrors = 0;
const perSlug = {};

for (const work of publishedWorks) {
  const nodes = await admin
    .from("work_nodes")
    .select("id, kind, status, sort_order")
    .eq("work_id", work.id);
  if (nodes.error) {
    updateErrors += 1;
    continue;
  }
  const ordered = sortNodes(nodes.data ?? []);
  let currentArc = null;
  const publishIds = [];
  for (const node of ordered) {
    if (node.kind === "arc") {
      currentArc = node;
      arcsSeen += 1;
      if (node.status === "draft") draftArcsSeen += 1;
    } else if (currentArc && node.status === "published" && currentArc.status !== "published") {
      if (!publishIds.includes(currentArc.id)) publishIds.push(currentArc.id);
    }
  }
  arcsNeedingPublish += publishIds.length;
  let updatedHere = 0;
  for (const id of publishIds) {
    const result = await admin
      .from("work_nodes")
      .update({ status: "published", published_at: new Date().toISOString() })
      .eq("id", id)
      .eq("work_id", work.id)
      .eq("kind", "arc")
      .eq("status", "draft");
    if (result.error) updateErrors += 1;
    else {
      arcsUpdated += 1;
      updatedHere += 1;
    }
  }
  perSlug[work.slug] = {
    arcs: ordered.filter((node) => node.kind === "arc").length,
    draftArcsBefore: ordered.filter((node) => node.kind === "arc" && node.status === "draft").length,
    publishedChapters: ordered.filter((node) => node.kind !== "arc" && node.status === "published").length,
    arcsPublishedNow: updatedHere,
  };
}

console.log(JSON.stringify({
  ok: updateErrors === 0,
  publishedWorks: publishedWorks.length,
  arcsSeen,
  draftArcsSeen,
  arcsNeedingPublish,
  arcsUpdated,
  updateErrors,
  rifters: perSlug["rifters-dyxtx"] ?? null,
  staticHours: perSlug["kairi-test-novel"] ?? null,
}, null, 2));
