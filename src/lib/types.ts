export type Profile = {
  id: string;
  discord_id: string | null;
  username: string;
  display_name: string;
  avatar_url: string | null;
  bio: string | null;
  is_guild_member: boolean;
  is_author: boolean;
  is_admin: boolean;
};

export type Work = {
  id: number;
  author_id: string;
  slug: string;
  title: string;
  synopsis: string | null;
  cover_path: string | null;
  format: StoryFormat;
  structure: "series" | "oneshot";
  genres: string[];
  series_status: "ongoing" | "completed" | "hiatus";
  reading_direction: "ltr" | "rtl";
  visibility: "public" | "unlisted" | "password";
  status: "draft" | "published";
  published_at: string | null;
  created_at: string;
  updated_at: string;
  profiles?: Pick<Profile, "username" | "display_name" | "avatar_url"> | null;
};

export type StoryFormat = "novel" | "light_novel" | "short_story" | "comic" | "manga" | "webtoon";

export type WorkNode = {
  id: number;
  work_id: number;
  parent_id: number | null;
  kind: string;
  title: string;
  body: Record<string, unknown>;
  body_html: string;
  sort_order: number;
  status: "draft" | "published";
  published_at: string | null;
  pages: string[];
  summary: string | null;
};

export type Artwork = {
  id: number;
  author_id: string;
  title: string;
  caption: string | null;
  image_path: string;
  tags: string[];
  visibility: "public" | "unlisted" | "password";
  status: "draft" | "published";
  published_at: string | null;
  profiles?: Pick<Profile, "username" | "display_name" | "avatar_url"> | null;
};

export type CommentRow = {
  id: number;
  target_type: string;
  target_id: number;
  user_id: string | null;
  guest_name: string | null;
  body: string;
  created_at: string;
  profiles?: Pick<Profile, "username" | "display_name" | "avatar_url"> | null;
};

export type SessionProfile = Profile | null;
