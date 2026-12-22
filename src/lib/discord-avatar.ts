type DiscordAvatarUser = {
  id: string;
  avatar?: string | null;
  discriminator?: string | null;
};

export function discordCustomAvatarUrl(userId: string, avatar: string) {
  return `https://cdn.discordapp.com/avatars/${userId}/${avatar}.png`;
}

export function discordDefaultAvatarUrl(userId: string, discriminator?: string | null) {
  let index = 0;
  if (discriminator && discriminator !== "0") {
    const parsed = Number(discriminator);
    index = Number.isFinite(parsed) ? parsed % 5 : 0;
  } else {
    try {
      index = Number((BigInt(userId) >> BigInt(22)) % BigInt(6));
    } catch {
      index = 0;
    }
  }
  return `https://cdn.discordapp.com/embed/avatars/${index}.png`;
}

export function discordProfileAvatarUrl(user: DiscordAvatarUser) {
  if (user.avatar) return discordCustomAvatarUrl(user.id, user.avatar);
  return discordDefaultAvatarUrl(user.id, user.discriminator);
}

export function metadataAvatarUrl(metadata: Record<string, unknown> | undefined) {
  for (const key of ["avatar_url", "picture"] as const) {
    const value = metadata?.[key];
    if (typeof value === "string" && value.startsWith("https://")) return value;
  }
  return null;
}
