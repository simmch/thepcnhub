import type { WorkNode } from "@/lib/types";
import { isArcNode, sortNodes } from "@/lib/story-formats";
import { createClient } from "@/lib/supabase/server";

const CONTENTS_CHAPTER_FIELDS = "id, work_id, kind, title, sort_order, status, published_at, summary";
const READER_CHAPTER_FIELDS = "id, work_id, kind, title, body, body_html, sort_order, status, published_at, pages, summary";
const ARC_FIELDS = "id, work_id, kind, title, sort_order, status";

type NodeRow = Partial<WorkNode> & Pick<WorkNode, "id" | "work_id" | "kind" | "title" | "sort_order" | "status">;
type ServerClient = Awaited<ReturnType<typeof createClient>>;

function asWorkNode(row: NodeRow): WorkNode {
  return {
    id: row.id,
    work_id: row.work_id,
    parent_id: row.parent_id ?? null,
    kind: row.kind,
    title: row.title,
    body: row.body ?? {},
    body_html: row.body_html ?? "",
    sort_order: row.sort_order,
    status: row.status,
    published_at: row.published_at ?? null,
    pages: row.pages ?? [],
    summary: row.summary ?? null,
  };
}

async function loadRows(supabase: ServerClient, workId: number, chapterFields: string) {
  const [{ data: chapters }, { data: arcs }] = await Promise.all([
    supabase
      .from("work_nodes")
      .select(chapterFields)
      .eq("work_id", workId)
      .eq("status", "published")
      .neq("kind", "arc")
      .order("sort_order"),
    supabase
      .from("work_nodes")
      .select(ARC_FIELDS)
      .eq("work_id", workId)
      .eq("kind", "arc")
      .order("sort_order"),
  ]);
  return sortNodes([...(chapters ?? []), ...(arcs ?? [])].map((row) => asWorkNode(row as NodeRow))).filter(
    (node) => isArcNode(node) || node.status === "published",
  );
}

export async function loadPublicContentsNodes(supabase: ServerClient, workId: number) {
  return loadRows(supabase, workId, CONTENTS_CHAPTER_FIELDS);
}

export async function loadPublicReaderNodes(supabase: ServerClient, workId: number) {
  return loadRows(supabase, workId, READER_CHAPTER_FIELDS);
}
