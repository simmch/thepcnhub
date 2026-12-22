import { NextResponse } from "next/server";
import { discordProfileAvatarUrl, metadataAvatarUrl } from "@/lib/discord-avatar";
import { createAdminClient, hasAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { siteOriginFromRequest } from "@/lib/site-origin";

const GUILD_ID = process.env.DISCORD_GUILD_ID ?? "543442011156643871";
const ADMINISTRATOR = 0x8;

type DiscordGuild = {
  id: string;
  owner?: boolean;
  permissions?: string;
};

type DiscordMe = {
  id: string;
  avatar?: string | null;
  discriminator?: string | null;
};

async function resolveDiscordAvatar(
  metadata: Record<string, unknown> | undefined,
  token: string | undefined,
  discordId: string,
) {
  const fromMetadata = metadataAvatarUrl(metadata);
  if (fromMetadata) return fromMetadata;

  if (token) {
    const meRes = await fetch("https://discord.com/api/users/@me", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (meRes.ok) {
      const me = (await meRes.json()) as DiscordMe;
      if (me.id) return discordProfileAvatarUrl(me);
    }
  }

  if (discordId) return discordProfileAvatarUrl({ id: discordId });
  return null;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const origin = siteOriginFromRequest(request);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.provider_token;
      const user = sessionData.session?.user;
      const userId = user?.id;
      const metadata = user?.user_metadata as Record<string, unknown> | undefined;
      const discordId = String(metadata?.provider_id ?? metadata?.sub ?? "");
      const avatarUrl = await resolveDiscordAvatar(metadata, token ?? undefined, discordId);

      if (userId) {
        const profileUpdate: {
          avatar_url?: string;
          is_guild_member?: boolean;
          is_admin?: boolean;
          is_author?: boolean;
          discord_id?: string | null;
        } = {};
        if (avatarUrl) profileUpdate.avatar_url = avatarUrl;

        if (token && hasAdminClient()) {
          const guildsRes = await fetch("https://discord.com/api/users/@me/guilds", {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (guildsRes.ok) {
            const guilds = (await guildsRes.json()) as DiscordGuild[];
            const guild = guilds.find((item) => item.id === GUILD_ID);
            const permissions = Number(guild?.permissions ?? 0);
            const bootstrap = (process.env.DISCORD_BOOTSTRAP_ADMIN_IDS ?? "")
              .split(",")
              .map((value) => value.trim())
              .filter(Boolean);
            profileUpdate.is_guild_member = Boolean(guild);
            profileUpdate.is_admin = Boolean(guild?.owner) || Boolean(permissions & ADMINISTRATOR) || bootstrap.includes(discordId);
            profileUpdate.discord_id = discordId || null;
            if (guild) {
              profileUpdate.is_author = true;
            } else {
              const { data: approved } = await createAdminClient()
                .from("authorship_requests")
                .select("id")
                .eq("user_id", userId)
                .eq("status", "approved")
                .limit(1)
                .maybeSingle();
              profileUpdate.is_author = Boolean(approved);
            }
          }
        }

        if (Object.keys(profileUpdate).length > 0) {
          if (hasAdminClient()) {
            await createAdminClient().from("profiles").update(profileUpdate).eq("id", userId);
          } else if (profileUpdate.avatar_url) {
            await supabase.from("profiles").update({ avatar_url: profileUpdate.avatar_url }).eq("id", userId);
          }
        }
      }
      return NextResponse.redirect(`${origin}${next.startsWith("/") ? next : "/"}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth`);
}
