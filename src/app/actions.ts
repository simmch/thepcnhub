"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createAdminClient, hasAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile, getGuestId } from "@/lib/session";
import { slugify } from "@/lib/slug";
import {
  comboKey,
  comboLabel,
  nomineeKey,
  votingState,
  type AwardCategory,
  type AwardSeason,
  type BallotPayload,
} from "@/lib/awards";
import { syncAwardActivityFromDiscord } from "@/lib/discord-activity";
import { loadAllGuildMembers, syncGuildMembersFromDiscord, syncGuildMembersFromHub } from "@/lib/discord-members";
import { siteOrigin } from "@/lib/site-origin";
import { formatInfo, groupByArc, insertIndexForArcEnd, isArcNode, isStoryFormat, moveArcBlock, sortNodes } from "@/lib/story-formats";
import type { WorkNode } from "@/lib/types";
import { findSpellingIssues } from "@/lib/spellcheck";
import type { SpellingIssue } from "@/lib/spellcheck-words";

function requireMember(profile: Awaited<ReturnType<typeof getCurrentProfile>>) {
  if (!profile?.is_guild_member) {
    throw new Error("PCN membership is required.");
  }
  return profile;
}

export async function signInWithDiscord(formData: FormData) {
  const supabase = await createClient();
  const origin = await siteOrigin();
  const requested = String(formData.get("next") ?? "/");
  const next = requested.startsWith("/") && !requested.startsWith("//") ? requested : "/";
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "discord",
    options: {
      redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
      scopes: "identify guilds guilds.members.read",
    },
  });
  if (error) redirect(`/login?error=${encodeURIComponent(error.message)}`);
  if (data.url) redirect(data.url);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function requestAuthorship(formData: FormData) {
  const profile = await getCurrentProfile();
  if (!profile) throw new Error("Sign in to request access.");
  if (profile.is_author) throw new Error("You can already publish.");
  if (profile.is_guild_member) {
    if (!hasAdminClient()) throw new Error("Author access is unavailable.");
    await createAdminClient().from("profiles").update({ is_author: true }).eq("id", profile.id);
    revalidatePath("/me");
    revalidatePath("/studio");
    return;
  }
  const supabase = await createClient();
  const { data: pending } = await supabase
    .from("authorship_requests")
    .select("id")
    .eq("user_id", profile.id)
    .eq("status", "pending")
    .limit(1)
    .maybeSingle();
  if (pending) throw new Error("Your access request is already waiting for review.");
  const { error } = await supabase.from("authorship_requests").insert({
    user_id: profile.id,
    message: String(formData.get("message") ?? ""),
  });
  if (error) throw new Error("Could not send the access request.");
  revalidatePath("/me");
}

export async function reviewAuthorship(formData: FormData) {
  const profile = await getCurrentProfile();
  if (!profile?.is_admin) throw new Error("Admin only.");
  const id = Number(formData.get("id"));
  const status = String(formData.get("status"));
  const userId = String(formData.get("user_id"));
  if (!hasAdminClient()) throw new Error("SUPABASE_SECRET_KEY is missing.");
  const admin = createAdminClient();
  await admin.from("authorship_requests").update({
    status,
    reviewed_by: profile.id,
    reviewed_at: new Date().toISOString(),
  }).eq("id", id);
  if (status === "approved") {
    await admin.from("profiles").update({ is_author: true }).eq("id", userId);
  }
  revalidatePath("/admin");
}

export async function rateTarget(formData: FormData) {
  const targetType = String(formData.get("target_type"));
  const targetId = Number(formData.get("target_id"));
  const stars = Number(formData.get("stars"));
  const profile = await getCurrentProfile();
  const guestId = await getGuestId();

  if (profile) {
    const supabase = await createClient();
    const { data: existing } = await supabase
      .from("ratings")
      .select("id")
      .eq("target_type", targetType)
      .eq("target_id", targetId)
      .eq("user_id", profile.id)
      .maybeSingle();
    if (existing) {
      await supabase.from("ratings").update({ stars, updated_at: new Date().toISOString() }).eq("id", existing.id);
    } else {
      await supabase.from("ratings").insert({ target_type: targetType, target_id: targetId, user_id: profile.id, stars });
    }
  } else {
    if (!guestId || !hasAdminClient()) throw new Error("Guest rating is unavailable.");
    const admin = createAdminClient();
    const { data: existing } = await admin
      .from("ratings")
      .select("id")
      .eq("target_type", targetType)
      .eq("target_id", targetId)
      .eq("guest_id", guestId)
      .maybeSingle();
    if (existing) {
      await admin.from("ratings").update({ stars, updated_at: new Date().toISOString() }).eq("id", existing.id);
    } else {
      await admin.from("ratings").insert({ target_type: targetType, target_id: targetId, guest_id: guestId, stars });
    }
  }
  revalidatePath("/");
}

export async function addComment(formData: FormData) {
  const targetType = String(formData.get("target_type"));
  const targetId = Number(formData.get("target_id"));
  const body = String(formData.get("body") ?? "").trim();
  if (!body) return;
  const profile = await getCurrentProfile();
  if (profile) {
    const supabase = await createClient();
    await supabase.from("comments").insert({
      target_type: targetType,
      target_id: targetId,
      user_id: profile.id,
      body,
    });
  } else {
    const guestId = await getGuestId();
    if (!guestId || !hasAdminClient()) throw new Error("Guest comments are unavailable.");
    const admin = createAdminClient();
    await admin.from("comments").insert({
      target_type: targetType,
      target_id: targetId,
      guest_id: guestId,
      guest_name: String(formData.get("guest_name") ?? "Guest").slice(0, 40) || "Guest",
      body,
    });
  }
  revalidatePath("/");
}

export async function toggleFavorite(formData: FormData) {
  const profile = requireMember(await getCurrentProfile());
  const supabase = await createClient();
  const targetType = String(formData.get("target_type"));
  const targetId = Number(formData.get("target_id"));
  const { data: existing } = await supabase
    .from("favorites")
    .select("id")
    .eq("user_id", profile.id)
    .eq("target_type", targetType)
    .eq("target_id", targetId)
    .maybeSingle();
  if (existing) {
    await supabase.from("favorites").delete().eq("id", existing.id);
  } else {
    await supabase.from("favorites").insert({ user_id: profile.id, target_type: targetType, target_id: targetId });
  }
  revalidatePath("/");
}

export async function toggleFollow(formData: FormData) {
  const profile = requireMember(await getCurrentProfile());
  const authorId = String(formData.get("author_id"));
  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("follows")
    .select("author_id")
    .eq("follower_id", profile.id)
    .eq("author_id", authorId)
    .maybeSingle();
  if (existing) {
    await supabase.from("follows").delete().eq("follower_id", profile.id).eq("author_id", authorId);
  } else {
    await supabase.from("follows").insert({ follower_id: profile.id, author_id: authorId });
  }
  revalidatePath("/");
}

export async function unlockContent(formData: FormData) {
  const kind = String(formData.get("kind")) as "work" | "artwork";
  const id = Number(formData.get("id"));
  const password = String(formData.get("password") ?? "");
  if (!hasAdminClient()) throw new Error("SUPABASE_SECRET_KEY is missing.");
  const admin = createAdminClient();
  const rpc = kind === "work" ? "verify_work_password" : "verify_artwork_password";
  const args = kind === "work" ? { p_work_id: id, plain: password } : { p_artwork_id: id, plain: password };
  const { data, error } = await admin.rpc(rpc, args);
  if (error || !data) {
    throw new Error("That password did not match.");
  }
  const store = await cookies();
  store.set(`unlock_${kind}_${id}`, "1", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 12 });
  revalidatePath("/");
}

export async function createWork(formData: FormData) {
  const profile = await getCurrentProfile();
  if (!profile?.is_author) throw new Error("Author access required.");
  const title = String(formData.get("title") ?? "").trim() || "Untitled";
  const format = String(formData.get("format") ?? "novel");
  const storyFormat = isStoryFormat(format) ? format : "novel";
  const oneshot = String(formData.get("structure") ?? "series") === "oneshot";
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("works")
    .insert({
      author_id: profile.id,
      title,
      slug: slugify(title),
      synopsis: String(formData.get("synopsis") ?? ""),
      format: storyFormat,
      structure: oneshot ? "oneshot" : "series",
      series_status: oneshot ? "completed" : "ongoing",
      reading_direction: format === "manga" ? "rtl" : "ltr",
    })
    .select("id, slug")
    .single();
  if (error || !data) throw error ?? new Error("Could not create story.");
  if (oneshot) {
    const { data: node, error: nodeError } = await supabase.from("work_nodes").insert({
      work_id: data.id,
      kind: formatInfo(storyFormat).episode.toLowerCase(),
      title,
      sort_order: 1,
    }).select("id").single();
    if (nodeError || !node) throw nodeError ?? new Error("Could not start that one-shot.");
    redirect(`/studio/stories/${data.id}?node=${node.id}`);
  }
  redirect(`/studio/stories/${data.id}`);
}

export async function checkSpelling(text: string): Promise<SpellingIssue[]> {
  const profile = await getCurrentProfile();
  if (!profile?.is_author) throw new Error("Author access required.");
  return findSpellingIssues(text.slice(0, 200_000));
}

function ownMediaPath(profileId: string, path: string) {
  return path.startsWith(`${profileId}/`) && !path.includes("..");
}

export async function setWorkCover(input: { workId: number; path: string | null }) {
  const profile = await getCurrentProfile();
  if (!profile?.is_author) throw new Error("Author access required.");
  if (input.path && !ownMediaPath(profile.id, input.path)) throw new Error("That upload does not belong to you.");
  const supabase = await createClient();
  const { error } = await supabase.from("works")
    .update({ cover_path: input.path, updated_at: new Date().toISOString() })
    .eq("id", input.workId).select("id").single();
  if (error) throw error;
  revalidatePath(`/studio/stories/${input.workId}`);
  revalidatePath("/stories");
}

export async function setEpisodePages(input: { workId: number; nodeId: number; pages: string[] }) {
  const profile = await getCurrentProfile();
  if (!profile?.is_author) throw new Error("Author access required.");
  if (input.pages.some((path) => !ownMediaPath(profile.id, path))) throw new Error("One of those pages does not belong to you.");
  const supabase = await createClient();
  const { error } = await supabase.from("work_nodes")
    .update({ pages: input.pages, updated_at: new Date().toISOString() })
    .eq("id", input.nodeId).eq("work_id", input.workId).select("id").single();
  if (error) throw error;
  revalidatePath(`/studio/stories/${input.workId}`);
  return { savedAt: new Date().toISOString() };
}

async function loadOwnedNodes(workId: number) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("work_nodes").select("*").eq("work_id", workId).order("sort_order");
  if (error) throw error;
  return sortNodes((data ?? []) as WorkNode[]);
}

async function writeSortOrder(workId: number, nodes: { id: number; sort_order: number }[]) {
  const supabase = await createClient();
  for (const [position, node] of nodes.entries()) {
    const next = position + 1;
    if (node.sort_order === next) continue;
    const { error } = await supabase.from("work_nodes").update({ sort_order: next }).eq("id", node.id).eq("work_id", workId);
    if (error) throw error;
  }
}

async function syncArcPublication(workId: number) {
  const nodes = await loadOwnedNodes(workId);
  const supabase = await createClient();
  for (const group of groupByArc(nodes)) {
    if (!group.arc) continue;
    const shouldPublish = group.episodes.some((entry) => entry.node.status === "published");
    const nextStatus = shouldPublish ? "published" : "draft";
    if (group.arc.status === nextStatus) continue;
    const { error } = await supabase.from("work_nodes").update({
      status: nextStatus,
      published_at: shouldPublish ? (group.arc.published_at ?? new Date().toISOString()) : group.arc.published_at,
      updated_at: new Date().toISOString(),
    }).eq("id", group.arc.id).eq("work_id", workId).eq("kind", "arc");
    if (error) throw error;
  }
}

function revalidateStoryPaths(workId: number, slug?: string | null) {
  revalidatePath(`/studio/stories/${workId}`);
  revalidatePath("/stories");
  revalidatePath("/");
  if (slug) {
    revalidatePath(`/stories/${slug}`);
    revalidatePath("/stories/[slug]/[nodeId]", "page");
  }
}

async function requireOwnedSeries(workId: number, profile: { id: string; is_admin: boolean }) {
  const work = await requireOwnedWork(workId, profile);
  if (work.structure === "oneshot") throw new Error("A one-shot stays a single piece.");
  return work;
}

async function insertNodeAt(workId: number, kind: string, title: string, summary: string | null, index: number) {
  const supabase = await createClient();
  const nodes = await loadOwnedNodes(workId);
  const nextOrder = Math.max(0, ...nodes.map((node) => node.sort_order)) + 1;
  const { data, error } = await supabase.from("work_nodes").insert({
    work_id: workId,
    kind,
    title,
    summary,
    sort_order: nextOrder,
  }).select("id").single();
  if (error || !data) throw error ?? new Error("Could not add that entry.");
  const ordered = [...nodes];
  const insertAt = Math.max(0, Math.min(index, ordered.length));
  ordered.splice(insertAt, 0, { id: data.id, sort_order: nextOrder } as WorkNode);
  await writeSortOrder(workId, ordered);
  return data.id as number;
}

export async function moveNode(formData: FormData) {
  const profile = await getCurrentProfile();
  if (!profile?.is_author) throw new Error("Author access required.");
  const workId = Number(formData.get("work_id"));
  const nodeId = Number(formData.get("node_id"));
  const direction = String(formData.get("direction")) === "up" ? -1 : 1;
  const owned = await requireOwnedSeries(workId, profile);
  const rows = await loadOwnedNodes(workId);
  const index = rows.findIndex((row) => row.id === nodeId);
  if (index < 0 || isArcNode(rows[index])) return;
  const swap = rows[index + direction];
  if (!swap) return;
  const ordered = [...rows];
  [ordered[index], ordered[index + direction]] = [ordered[index + direction], ordered[index]];
  await writeSortOrder(workId, ordered);
  await syncArcPublication(workId);
  revalidateStoryPaths(workId, owned.slug);
}

export async function moveArc(formData: FormData) {
  const profile = await getCurrentProfile();
  if (!profile?.is_author) throw new Error("Author access required.");
  const workId = Number(formData.get("work_id"));
  const nodeId = Number(formData.get("node_id"));
  const direction = String(formData.get("direction")) === "up" ? -1 : 1;
  const owned = await requireOwnedSeries(workId, profile);
  const rows = await loadOwnedNodes(workId);
  const arc = rows.find((row) => row.id === nodeId);
  if (!arc || !isArcNode(arc)) throw new Error("That arc could not be found.");
  const ordered = moveArcBlock(rows, nodeId, direction);
  if (!ordered) return;
  await writeSortOrder(workId, ordered);
  await syncArcPublication(workId);
  revalidateStoryPaths(workId, owned.slug);
}

export async function deleteNode(formData: FormData) {
  const profile = await getCurrentProfile();
  if (!profile?.is_author) throw new Error("Author access required.");
  const workId = Number(formData.get("work_id"));
  const nodeId = Number(formData.get("node_id"));
  const owned = await requireOwnedWork(workId, profile);
  const supabase = await createClient();
  const { data: node } = await supabase.from("work_nodes").select("id, kind").eq("id", nodeId).eq("work_id", workId).maybeSingle();
  if (!node) throw new Error("That entry could not be found.");
  if (isArcNode(node)) throw new Error("Delete an arc with the arc control. Chapters stay.");
  await supabase.from("drafts").delete().eq("node_id", nodeId).eq("author_id", profile.id);
  const { error } = await supabase.from("work_nodes").delete().eq("id", nodeId).eq("work_id", workId);
  if (error) throw error;
  await syncArcPublication(workId);
  revalidateStoryPaths(workId, owned.slug);
  redirect(`/studio/stories/${workId}`);
}

export async function deleteArc(formData: FormData) {
  const profile = await getCurrentProfile();
  if (!profile?.is_author) throw new Error("Author access required.");
  const workId = Number(formData.get("work_id"));
  const nodeId = Number(formData.get("node_id"));
  const owned = await requireOwnedSeries(workId, profile);
  const supabase = await createClient();
  const { data: node } = await supabase.from("work_nodes").select("id, kind").eq("id", nodeId).eq("work_id", workId).maybeSingle();
  if (!node || !isArcNode(node)) throw new Error("That arc could not be found.");
  const { error } = await supabase.from("work_nodes").delete().eq("id", nodeId).eq("work_id", workId).eq("kind", "arc");
  if (error) throw error;
  await syncArcPublication(workId);
  revalidateStoryPaths(workId, owned.slug);
  redirect(`/studio/stories/${workId}`);
}

export async function updateNodeDetails(formData: FormData) {
  const profile = await getCurrentProfile();
  if (!profile?.is_author) throw new Error("Author access required.");
  const workId = Number(formData.get("work_id"));
  const nodeId = Number(formData.get("node_id"));
  const owned = await requireOwnedWork(workId, profile);
  const supabase = await createClient();
  const { data: node } = await supabase.from("work_nodes").select("id, kind, title").eq("id", nodeId).eq("work_id", workId).maybeSingle();
  if (!node) throw new Error("That entry could not be found.");
  const patch: Record<string, unknown> = {
    summary: String(formData.get("summary") ?? "").trim() || null,
    updated_at: new Date().toISOString(),
  };
  const title = formData.get("title");
  if (title !== null) {
    const nextTitle = String(title).trim();
    if (isArcNode(node)) {
      if (!nextTitle) redirect(`/studio/stories/${workId}?error=arc-title`);
      patch.title = nextTitle;
    } else {
      patch.title = nextTitle || "Untitled";
    }
  }
  const { error } = await supabase.from("work_nodes").update(patch).eq("id", nodeId).eq("work_id", workId);
  if (error) throw error;
  revalidateStoryPaths(workId, owned.slug);
}

export async function renameArc(formData: FormData) {
  const profile = await getCurrentProfile();
  if (!profile?.is_author) throw new Error("Author access required.");
  const workId = Number(formData.get("work_id"));
  const nodeId = Number(formData.get("node_id"));
  const title = String(formData.get("title") ?? "").trim();
  const owned = await requireOwnedSeries(workId, profile);
  if (!title) redirect(`/studio/stories/${workId}?error=arc-title`);
  const supabase = await createClient();
  const { data: node } = await supabase.from("work_nodes").select("id, kind").eq("id", nodeId).eq("work_id", workId).maybeSingle();
  if (!node || !isArcNode(node)) throw new Error("That arc could not be found.");
  const { error } = await supabase.from("work_nodes").update({
    title,
    updated_at: new Date().toISOString(),
  }).eq("id", nodeId).eq("work_id", workId).eq("kind", "arc");
  if (error) throw error;
  revalidateStoryPaths(workId, owned.slug);
}

export async function unpublishNode(formData: FormData) {
  const profile = await getCurrentProfile();
  if (!profile?.is_author) throw new Error("Author access required.");
  const workId = Number(formData.get("work_id"));
  const nodeId = Number(formData.get("node_id"));
  const owned = await requireOwnedWork(workId, profile);
  const supabase = await createClient();
  await supabase.from("work_nodes").update({ status: "draft" }).eq("id", nodeId).eq("work_id", workId);
  const { count } = await supabase.from("work_nodes").select("id", { count: "exact", head: true }).eq("work_id", workId).eq("status", "published").neq("kind", "arc");
  if (!count) {
    await supabase.from("works").update({ status: "draft" }).eq("id", workId);
  }
  await syncArcPublication(workId);
  revalidateStoryPaths(workId, owned.slug);
}

export async function saveDraft(input: {
  workId: number;
  nodeId: number;
  title: string;
  body: Record<string, unknown>;
  bodyHtml: string;
}) {
  const profile = await getCurrentProfile();
  if (!profile?.is_author) throw new Error("Author access required.");
  const owned = await requireOwnedWork(input.workId, profile);
  const supabase = await createClient();
  const draft = await supabase.from("drafts").upsert({
    author_id: profile.id,
    work_id: input.workId,
    node_id: input.nodeId,
    title: input.title,
    body: input.body,
    body_html: input.bodyHtml,
    updated_at: new Date().toISOString(),
  }, { onConflict: "author_id,node_id" });
  if (draft.error) throw draft.error;
  const node = await supabase.from("work_nodes").update({
    title: input.title,
    body: input.body,
    body_html: input.bodyHtml,
    updated_at: new Date().toISOString(),
  }).eq("id", input.nodeId).select("id").single();
  if (node.error) throw node.error;
  revalidateStoryPaths(input.workId, owned.slug);
  return { savedAt: new Date().toISOString() };
}

export async function addNode(formData: FormData) {
  const profile = await getCurrentProfile();
  if (!profile?.is_author) throw new Error("Author access required.");
  const workId = Number(formData.get("work_id"));
  const owned = await requireOwnedSeries(workId, profile);
  const kind = String(formData.get("kind") ?? "chapter").trim().toLowerCase() || "chapter";
  const rawTitle = String(formData.get("title") ?? "").trim();
  if (kind === "arc" && !rawTitle) redirect(`/studio/stories/${workId}?error=arc-title`);
  const title = rawTitle || (kind === "arc" ? "New arc" : "Untitled");
  const summary = String(formData.get("summary") ?? "").trim() || null;
  const nodes = await loadOwnedNodes(workId);
  const beforeId = Number(formData.get("before_id"));
  const arcId = Number(formData.get("arc_id"));
  let index = nodes.length;
  if (Number.isFinite(beforeId) && beforeId > 0) {
    const beforeIndex = nodes.findIndex((node) => node.id === beforeId);
    if (beforeIndex < 0) throw new Error("That place in the series could not be found.");
    index = beforeIndex;
  } else if (kind !== "arc" && Number.isFinite(arcId) && arcId > 0) {
    const arcEnd = insertIndexForArcEnd(nodes, arcId);
    if (arcEnd < 0) throw new Error("That arc could not be found.");
    index = arcEnd;
  }
  const id = await insertNodeAt(workId, kind, title, summary, index);
  await syncArcPublication(workId);
  revalidateStoryPaths(workId, owned.slug);
  redirect(`/studio/stories/${workId}${kind === "arc" ? "" : `?node=${id}`}`);
}

async function requireOwnedWork(workId: number, profile: { id: string; is_admin: boolean }) {
  const supabase = await createClient();
  const { data: work } = await supabase.from("works").select("id, author_id, slug, cover_path, structure").eq("id", workId).maybeSingle();
  if (!work || (work.author_id !== profile.id && !profile.is_admin)) throw new Error("You can only change your own stories.");
  return work;
}

async function clearEngagement(targetType: string, targetIds: number[]) {
  if (!targetIds.length || !hasAdminClient()) return;
  const admin = createAdminClient();
  await admin.from("comments").delete().eq("target_type", targetType).in("target_id", targetIds);
  await admin.from("ratings").delete().eq("target_type", targetType).in("target_id", targetIds);
  await admin.from("favorites").delete().eq("target_type", targetType).in("target_id", targetIds);
  await admin.from("page_views").delete().eq("target_type", targetType).in("target_id", targetIds);
  await admin.from("featured_items").delete().eq("target_type", targetType).in("target_id", targetIds);
}

async function removeOwnedMedia(paths: Array<string | null | undefined>) {
  const unique = [...new Set(paths.filter((path): path is string => Boolean(path)))];
  if (!unique.length) return;
  const supabase = await createClient();
  await supabase.storage.from("media").remove(unique);
}

async function authorUsername(authorId: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("username").eq("id", authorId).maybeSingle();
  return data?.username ?? null;
}

export async function deleteWork(formData: FormData) {
  const profile = await getCurrentProfile();
  if (!profile?.is_author) throw new Error("Author access required.");
  const workId = Number(formData.get("work_id"));
  if (!Number.isFinite(workId)) throw new Error("That story could not be found.");
  const work = await requireOwnedWork(workId, profile);
  const supabase = await createClient();
  const { data: nodes } = await supabase.from("work_nodes").select("id, pages").eq("work_id", workId);
  const nodeIds = (nodes ?? []).map((node) => node.id as number);
  const pages = (nodes ?? []).flatMap((node) => (Array.isArray(node.pages) ? node.pages : []));
  const { error } = await supabase.from("works").delete().eq("id", workId);
  if (error) throw new Error("Could not delete that story.");
  await clearEngagement("work", [workId]);
  await clearEngagement("work_node", nodeIds);
  await removeOwnedMedia([work.cover_path, ...pages]);
  const username = await authorUsername(work.author_id);
  revalidatePath("/");
  revalidatePath("/stories");
  revalidatePath("/studio");
  revalidatePath(`/stories/${work.slug}`);
  if (username) revalidatePath(`/u/${username}`);
  redirect("/studio");
}

export async function deleteArtwork(formData: FormData) {
  const profile = await getCurrentProfile();
  if (!profile?.is_author) throw new Error("Author access required.");
  const artworkId = Number(formData.get("artwork_id"));
  if (!Number.isFinite(artworkId)) throw new Error("That artwork could not be found.");
  const supabase = await createClient();
  const { data: art } = await supabase.from("artworks").select("id, author_id, image_path").eq("id", artworkId).maybeSingle();
  if (!art || (art.author_id !== profile.id && !profile.is_admin)) throw new Error("You can only delete your own art.");
  const { error } = await supabase.from("artworks").delete().eq("id", artworkId);
  if (error) throw new Error("Could not delete that artwork.");
  await clearEngagement("artwork", [artworkId]);
  await removeOwnedMedia([art.image_path]);
  const username = await authorUsername(art.author_id);
  revalidatePath("/");
  revalidatePath("/art");
  revalidatePath("/studio");
  revalidatePath(`/art/${artworkId}`);
  if (username) revalidatePath(`/u/${username}`);
  redirect("/studio");
}

export async function publishNode(formData: FormData) {
  const profile = await getCurrentProfile();
  if (!profile?.is_author) throw new Error("Author access required.");
  const nodeId = Number(formData.get("node_id"));
  const workId = Number(formData.get("work_id"));
  await requireOwnedWork(workId, profile);
  const supabase = await createClient();
  const { data: target } = await supabase.from("work_nodes").select("id, kind").eq("id", nodeId).eq("work_id", workId).maybeSingle();
  if (!target || isArcNode(target)) throw new Error("Publish a chapter, issue, episode, or part. Arcs are headings.");
  const section = await supabase.from("work_nodes").update({
    status: "published",
    published_at: new Date().toISOString(),
  }).eq("id", nodeId).eq("work_id",workId).select("id").single();
  if(section.error) throw section.error;
  await syncArcPublication(workId);
  const work = await supabase.from("works").update({
    status: "published",
    published_at: new Date().toISOString(),
    visibility: String(formData.get("visibility") ?? "public"),
  }).eq("id", workId).select("id, slug").single();
  if(work.error) throw work.error;
  if (formData.get("delete_draft") === "on") {
    await supabase.from("drafts").delete().eq("node_id", nodeId).eq("author_id", profile.id);
  }
  revalidateStoryPaths(workId, work.data?.slug);
  if (work.data?.slug) revalidatePath(`/stories/${work.data.slug}/${nodeId}`);
  redirect(`/studio/stories/${workId}?node=${nodeId}&published=1`);
}

export async function deleteDraft(formData: FormData) {
  const profile = await getCurrentProfile();
  if (!profile?.is_author) throw new Error("Author access required.");
  const supabase = await createClient();
  await supabase.from("drafts").delete().eq("id", Number(formData.get("draft_id"))).eq("author_id", profile.id);
  revalidatePath("/studio");
}

export async function updateWorkSettings(formData: FormData) {
  const profile = await getCurrentProfile();
  if (!profile?.is_author) throw new Error("Author access required.");
  const workId = Number(formData.get("work_id"));
  const visibility = String(formData.get("visibility") ?? "public");
  const password = String(formData.get("password") ?? "");
  const supabase = await createClient();
  const format = String(formData.get("format") ?? "");
  const seriesStatus = String(formData.get("series_status") ?? "ongoing");
  const patch: Record<string, unknown> = {
    title: String(formData.get("title") ?? "").trim() || "Untitled",
    synopsis: String(formData.get("synopsis") ?? ""),
    visibility,
    genres: String(formData.get("genres") ?? "")
      .split(",")
      .map((genre) => genre.trim())
      .filter(Boolean)
      .slice(0, 8),
    series_status: ["ongoing", "completed", "hiatus"].includes(seriesStatus) ? seriesStatus : "ongoing",
    reading_direction: String(formData.get("reading_direction")) === "rtl" ? "rtl" : "ltr",
    updated_at: new Date().toISOString(),
  };
  if (isStoryFormat(format)) patch.format = format;
  if (visibility === "password" && password) {
    const { data: hash } = await supabase.rpc("hash_content_password", { plain: password });
    patch.password_hash = hash;
  }
  await supabase.from("works").update(patch).eq("id", workId);
  revalidatePath(`/studio/stories/${workId}`);
}

export async function publishArtwork(input: {
  title: string;
  caption: string;
  visibility: string;
  password: string;
  path: string;
}) {
  const profile = await getCurrentProfile();
  if (!profile?.is_author) throw new Error("Author access required.");
  if (!ownMediaPath(profile.id, input.path)) throw new Error("That upload does not belong to you.");
  const title = input.title.trim();
  if (!title) throw new Error("Give the artwork a title.");
  const visibility = input.visibility === "password" ? "password" : "public";
  const supabase = await createClient();
  let passwordHash: string | null = null;
  if (visibility === "password") {
    if (!input.password.trim()) throw new Error("Enter a password to lock this artwork.");
    const { data: hash, error: hashError } = await supabase.rpc("hash_content_password", { plain: input.password });
    if (hashError || !hash) throw new Error("Could not lock that image.");
    passwordHash = hash;
  }
  const { data, error } = await supabase.from("artworks").insert({
    author_id: profile.id,
    title,
    caption: input.caption,
    image_path: input.path,
    visibility,
    password_hash: passwordHash,
    status: "published",
  }).select("id").single();
  if (error || !data) {
    await supabase.storage.from("media").remove([input.path]);
    throw new Error("Could not publish that image.");
  }
  revalidatePath("/art");
  revalidatePath("/studio");
  revalidatePath(`/u/${profile.username}`);
  return data.id as number;
}

export async function pinFeatured(formData: FormData) {
  const profile = await getCurrentProfile();
  if (!profile?.is_admin) throw new Error("Admin only.");
  const supabase = await createClient();
  await supabase.from("featured_items").upsert({
    target_type: String(formData.get("target_type")),
    target_id: Number(formData.get("target_id")),
    created_by: profile.id,
  });
  revalidatePath("/");
  revalidatePath("/admin");
}

export async function recordView(targetType: string, targetId: number) {
  if (!hasAdminClient()) return;
  const admin = createAdminClient();
  const profile = await getCurrentProfile();
  const guestId = await getGuestId();
  await admin.from("page_views").insert({
    target_type: targetType,
    target_id: targetId,
    viewer_key: profile?.id ?? guestId,
  });
}

async function currentSeason() {
  const supabase = await createClient();
  const { data } = await supabase.from("award_seasons").select("*").eq("year", 2026).maybeSingle();
  return data as AwardSeason | null;
}

type BallotWriteOptions = {
  lastCategoryId?: number | null;
  submit?: boolean;
};

async function writeAwardBallot(payload: BallotPayload, options: BallotWriteOptions = {}) {
  const profile = requireMember(await getCurrentProfile());
  const season = await currentSeason();
  if (!season) throw new Error("Awards are not set up yet.");
  if (votingState(season) !== "open") throw new Error("Voting is not open.");
  if (!hasAdminClient()) throw new Error("Awards voting is unavailable.");

  const admin = createAdminClient();
  const { data: existing } = await admin
    .from("award_ballots")
    .select("id, submitted_at")
    .eq("season_id", season.id)
    .eq("voter_id", profile.id)
    .maybeSingle();
  if (existing?.submitted_at) throw new Error("Your ballot is submitted and locked.");

  const { data: categories, error: categoryError } = await admin
    .from("award_categories")
    .select("*")
    .eq("season_id", season.id);
  if (categoryError || !categories?.length) throw new Error("Could not load the award categories.");
  const members = await loadAllGuildMembers(admin);
  const known = new Set((categories as AwardCategory[]).map((category) => category.id));
  const lastCategoryId = options.lastCategoryId != null && known.has(options.lastCategoryId)
    ? options.lastCategoryId
    : null;

  const rows: Array<Record<string, unknown>> = [];
  for (const category of (categories ?? []) as AwardCategory[]) {
    if (category.kind === "moment") {
      const entries = (payload.moments[String(category.id)] ?? [])
        .map((entry) => entry.trim())
        .filter(Boolean)
        .slice(0, 25);
      for (const entry of entries) {
        rows.push({
          category_id: category.id,
          moment_text: entry.slice(0, 500),
        });
      }
      continue;
    }

    const labels = (payload.picks[String(category.id)] ?? [])
      .map((label) => label.trim())
      .filter(Boolean);
    if (category.kind === "person" && labels.length > 1) {
      throw new Error(`${category.name} takes one name.`);
    }
    if (category.kind === "duo" && labels.length > 2) {
      throw new Error(`${category.name} takes two names.`);
    }
    if (category.kind === "group" && labels.length > 8) {
      throw new Error(`${category.name} can include up to eight names.`);
    }

    const selected = labels.map((value) => {
      const byId = members.find((member) => member.discord_id === value);
      if (byId) return byId;
      const name = value.toLowerCase();
      const matches = members.filter((member) =>
        member.display_name.toLowerCase() === name || member.username.toLowerCase() === name
      );
      if (matches.length !== 1) throw new Error(`Choose an eligible member for ${category.name}.`);
      return matches[0];
    });
    if (new Set(selected.map(member => member.discord_id)).size !== selected.length) {
      throw new Error(`Choose different members for ${category.name}.`);
    }
    const choice = category.kind === "person" ? null : comboKey(selected.map(member => member.discord_id));
    for (const match of selected) {
      rows.push({
        category_id: category.id,
        nominee_key: nomineeKey(match.display_name, match.discord_id),
        nominee_label: match.display_name,
        choice_group: choice,
      });
    }
  }

  const record: Record<string, unknown> = {
    season_id: season.id,
    voter_id: profile.id,
    last_category_id: lastCategoryId,
    updated_at: new Date().toISOString(),
  };
  if (options.submit) record.submitted_at = new Date().toISOString();

  const { data: ballot, error: ballotError } = await admin
    .from("award_ballots")
    .upsert(record, { onConflict: "season_id,voter_id" })
    .select("id")
    .single();
  if (ballotError || !ballot) throw new Error(options.submit ? "Could not submit ballot." : "Could not save ballot.");

  if (!options.submit) {
    const { data: gate } = await admin
      .from("award_ballots")
      .select("submitted_at")
      .eq("id", ballot.id)
      .maybeSingle();
    if (gate?.submitted_at) throw new Error("Your ballot is submitted and locked.");
  }

  const previous = await admin.from("award_votes").select("*").eq("ballot_id", ballot.id);
  if (previous.error) throw new Error("Could not read the saved ballot.");
  const removed = await admin.from("award_votes").delete().eq("ballot_id", ballot.id);
  if (removed.error) throw new Error("Could not update the ballot.");

  if (rows.length) {
    const { error } = await admin.from("award_votes").insert(rows.map(row => ({...row, ballot_id: ballot.id})));
    if (error) {
      if (previous.data?.length) {
        const restored = await admin.from("award_votes").insert(previous.data);
        if (restored.error) throw new Error("Could not restore the previous ballot. Keep this page open and retry.");
      }
      throw new Error("Could not save votes. Your previous ballot was restored.");
    }
  }

  revalidatePath("/awards");
  revalidatePath("/awards/vote");
  revalidatePath("/admin/awards");
}

export async function saveAwardBallot(payload: BallotPayload, options: { lastCategoryId?: number | null } = {}) {
  await writeAwardBallot(payload, { lastCategoryId: options.lastCategoryId, submit: false });
}

export async function submitAwardBallot(payload: BallotPayload, options: { lastCategoryId?: number | null } = {}) {
  await writeAwardBallot(payload, { lastCategoryId: options.lastCategoryId, submit: true });
}

export async function updateAwardWindow(formData: FormData) {
  const profile = await getCurrentProfile();
  if (!profile?.is_admin) throw new Error("Admin only.");
  const starts = String(formData.get("voting_starts_at") ?? "");
  const ends = String(formData.get("voting_ends_at") ?? "");
  const supabase = await createClient();
  await supabase.from("award_seasons").update({
    voting_starts_at: starts ? new Date(starts).toISOString() : null,
    voting_ends_at: ends ? new Date(ends).toISOString() : null,
    updated_at: new Date().toISOString(),
  }).eq("year", 2026);
  revalidatePath("/awards");
  revalidatePath("/admin/awards");
}

export async function openAwardVoting() {
  const profile = await getCurrentProfile();
  if (!profile?.is_admin) throw new Error("Admin only.");
  const supabase = await createClient();
  await supabase.from("award_seasons").update({
    voting_starts_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }).eq("year", 2026);
  revalidatePath("/awards");
  revalidatePath("/awards/vote");
  revalidatePath("/admin/awards");
}

export async function closeAwardVoting() {
  const profile = await getCurrentProfile();
  if (!profile?.is_admin) throw new Error("Admin only.");
  const supabase = await createClient();
  await supabase.from("award_seasons").update({
    voting_ends_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }).eq("year", 2026);
  revalidatePath("/awards");
  revalidatePath("/admin/awards");
}

export async function tallyAwardResults() {
  const profile = await getCurrentProfile();
  if (!profile?.is_admin) throw new Error("Admin only.");
  if (!hasAdminClient()) throw new Error("SUPABASE_SECRET_KEY is missing.");
  const admin = createAdminClient();
  const season = await currentSeason();
  if (!season) throw new Error("Awards are not set up yet.");

  const { data: categories } = await admin.from("award_categories").select("*").eq("season_id", season.id);
  const { data: ballots } = await admin.from("award_ballots").select("id").eq("season_id", season.id).not("submitted_at", "is", null);
  const ballotIds = (ballots ?? []).map((ballot) => ballot.id);
  const { data: votes } = ballotIds.length
    ? await admin.from("award_votes").select("*").in("ballot_id", ballotIds)
    : { data: [] };

  for (const category of (categories ?? []) as AwardCategory[]) {
    const categoryVotes = (votes ?? []).filter((vote) => vote.category_id === category.id);
    let winnerLabel = "No votes yet";
    let winnerKey: string | null = null;
    let voteCount = 0;

    if (category.kind === "moment") {
      const seen = new Set<string>();
      const counts = new Map<string, { label: string; count: number }>();
      for (const vote of categoryVotes) {
        const label = String(vote.moment_text ?? "").trim();
        if (!label) continue;
        const key = label.toLowerCase();
        const ballotEntry = JSON.stringify([vote.ballot_id, key]);
        if (seen.has(ballotEntry)) continue;
        seen.add(ballotEntry);
        const current = counts.get(key) ?? { label, count: 0 };
        current.count += 1;
        counts.set(key, current);
      }
      const top = [...counts.values()].sort((a, b) => b.count - a.count)[0];
      if (top) {
        winnerLabel = top.label;
        winnerKey = top.label.toLowerCase();
        voteCount = top.count;
      }
    } else if (category.kind === "person") {
      const counts = new Map<string, { label: string; count: number }>();
      for (const vote of categoryVotes) {
        const key = String(vote.nominee_key ?? vote.nominee_label ?? "");
        const label = String(vote.nominee_label ?? "");
        if (!key || !label) continue;
        const current = counts.get(key) ?? { label, count: 0 };
        current.count += 1;
        counts.set(key, current);
      }
      const top = [...counts.entries()].sort((a, b) => b[1].count - a[1].count)[0];
      if (top) {
        winnerKey = top[0];
        winnerLabel = top[1].label;
        voteCount = top[1].count;
      }
    } else {
      const grouped = new Map<string, { labels: string[]; ballots: Set<number> }>();
      const ballots = new Map<number, typeof categoryVotes>();
      for (const vote of categoryVotes) {
        const picks = ballots.get(vote.ballot_id) ?? [];
        picks.push(vote);
        ballots.set(vote.ballot_id, picks);
      }
      for (const [ballotId, picks] of ballots) {
        if (picks.length < 2) continue;
        const key = comboKey(picks.map(vote => String(vote.nominee_key ?? vote.nominee_label)));
        const labels = picks.map(vote => String(vote.nominee_label));
        const current = grouped.get(key) ?? { labels, ballots: new Set<number>() };
        current.ballots.add(ballotId);
        grouped.set(key, current);
      }
      const top = [...grouped.entries()].sort((a, b) => b[1].ballots.size - a[1].ballots.size)[0];
      if (top) {
        winnerKey = top[0];
        winnerLabel = comboLabel(top[1].labels);
        voteCount = top[1].ballots.size;
      }
    }

    await admin.from("award_winners").upsert({
      category_id: category.id,
      season_id: season.id,
      winner_label: winnerLabel,
      winner_key: winnerKey,
      vote_count: voteCount,
      chosen_by: profile.id,
      chosen_at: new Date().toISOString(),
    });
  }

  revalidatePath("/admin/awards");
  revalidatePath("/awards/results");
  revalidatePath("/awards/wrap-up");
}

export async function publishAwardResults() {
  await setAwardResultsPublic(true);
}

export async function hideAwardResults() {
  await setAwardResultsPublic(false);
}

async function setAwardResultsPublic(resultsPublic: boolean) {
  const profile = await getCurrentProfile();
  if (!profile?.is_admin) throw new Error("Admin only.");
  const supabase = await createClient();
  await supabase.from("award_seasons").update({
    results_public: resultsPublic,
    updated_at: new Date().toISOString(),
  }).eq("year", 2026);
  revalidatePath("/");
  revalidatePath("/awards");
  revalidatePath("/awards/results");
  revalidatePath("/awards/wrap-up");
  revalidatePath("/admin/awards");
}

export async function saveAwardWrapUp(formData: FormData) {
  const profile = await getCurrentProfile();
  if (!profile?.is_admin) throw new Error("Admin only.");
  const supabase = await createClient();
  await supabase.from("award_seasons").update({
    wrap_up: String(formData.get("wrap_up") ?? ""),
    updated_at: new Date().toISOString(),
  }).eq("year", 2026);
  revalidatePath("/awards/wrap-up");
  revalidatePath("/admin/awards");
}

export async function setAwardWinner(formData: FormData) {
  const profile = await getCurrentProfile();
  if (!profile?.is_admin) throw new Error("Admin only.");
  const supabase = await createClient();
  await supabase.from("award_winners").upsert({
    category_id: Number(formData.get("category_id")),
    season_id: Number(formData.get("season_id")),
    winner_label: String(formData.get("winner_label") ?? "").trim(),
    notes: String(formData.get("notes") ?? ""),
    chosen_by: profile.id,
    chosen_at: new Date().toISOString(),
  });
  revalidatePath("/awards/results");
  revalidatePath("/admin/awards");
}

export async function syncAwardMembers() {
  const profile = await getCurrentProfile();
  if (!profile?.is_admin) throw new Error("Admin only.");
  await syncGuildMembersFromDiscord();
  await syncAwardActivityFromDiscord();
  revalidatePath("/awards/vote");
  revalidatePath("/admin/awards");
}

function awardSlug(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") || "award";
}

function revalidateAwardPaths() {
  revalidatePath("/awards");
  revalidatePath("/awards/vote");
  revalidatePath("/awards/demo");
  revalidatePath("/awards/results");
  revalidatePath("/awards/wrap-up");
  revalidatePath("/admin/awards");
}

export async function addAwardCategory(formData: FormData) {
  const profile = await getCurrentProfile();
  if (!profile?.is_admin) throw new Error("Admin only.");
  const season = await currentSeason();
  if (!season) throw new Error("Awards are not set up yet.");

  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const selectedGroup = String(formData.get("group_name") ?? "").trim();
  const customGroup = String(formData.get("custom_group") ?? "").trim();
  const groupName = customGroup || selectedGroup;
  const kind = String(formData.get("kind") ?? "").trim();

  if (!name) throw new Error("Category name is required.");
  if (!description) throw new Error("Add a sentence describing what this ballot means.");
  if (!groupName) throw new Error("Choose or enter a category group.");
  if (!["person", "duo", "group", "moment"].includes(kind)) {
    throw new Error("Choose a valid category type.");
  }

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("award_categories")
    .select("slug, sort_order")
    .eq("season_id", season.id);
  const used = new Set((existing ?? []).map((category) => category.slug));
  const base = awardSlug(name);
  let slug = base;
  let suffix = 2;
  while (used.has(slug)) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
  const sortOrder = Math.max(0, ...(existing ?? []).map((category) => category.sort_order ?? 0)) + 10;

  const { error } = await supabase.from("award_categories").insert({
    season_id: season.id,
    slug,
    name,
    description,
    group_name: groupName,
    kind,
    sort_order: sortOrder,
  });
  if (error) throw new Error("Could not add that category.");
  revalidateAwardPaths();
}

export async function removeAwardCategory(formData: FormData) {
  const profile = await getCurrentProfile();
  if (!profile?.is_admin) throw new Error("Admin only.");
  const season = await currentSeason();
  if (!season) throw new Error("Awards are not set up yet.");
  const categoryId = Number(formData.get("category_id"));
  if (!categoryId) throw new Error("Category is missing.");

  const supabase = await createClient();
  const { error } = await supabase
    .from("award_categories")
    .delete()
    .eq("id", categoryId)
    .eq("season_id", season.id);
  if (error) throw new Error("Could not remove that category.");
  revalidateAwardPaths();
}

export async function addAwardMembers(formData: FormData) {
  const profile = await getCurrentProfile();
  if (!profile?.is_admin) throw new Error("Admin only.");
  if (!hasAdminClient()) throw new Error("SUPABASE_SECRET_KEY is missing.");
  const names = String(formData.get("names") ?? "")
    .split(/\n|,/)
    .map((name) => name.trim())
    .filter(Boolean);
  const admin = createAdminClient();
  if (names.length) {
    await admin.from("guild_members").upsert(
      names.map((name) => ({
        discord_id: `manual:${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        username: name,
        display_name: name,
        source: "manual",
        synced_at: new Date().toISOString(),
      })),
      { onConflict: "discord_id" },
    );
  }
  await syncGuildMembersFromHub();
  revalidatePath("/awards/vote");
  revalidatePath("/admin/awards");
}
