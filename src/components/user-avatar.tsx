import Image from "next/image";
import Link from "next/link";

const SIZES = {
  sm: 28,
  md: 40,
  lg: 88,
} as const;

type AvatarSize = keyof typeof SIZES;

export function UserAvatar({
  name,
  avatarUrl,
  size = "sm",
}: {
  name: string;
  avatarUrl?: string | null;
  size?: AvatarSize;
}) {
  const px = SIZES[size];
  const initial = (name.trim()[0] ?? "?").toUpperCase();

  if (avatarUrl) {
    return (
      <Image
        className={`user-avatar user-avatar-${size}`}
        src={avatarUrl}
        alt=""
        width={px}
        height={px}
        sizes={`${px}px`}
      />
    );
  }

  return (
    <span className={`user-avatar user-avatar-${size} user-avatar-fallback`} aria-hidden="true">
      {initial}
    </span>
  );
}

export function UserIdentity({
  name,
  avatarUrl,
  href,
  size = "sm",
  className,
}: {
  name: string;
  avatarUrl?: string | null;
  href?: string;
  size?: AvatarSize;
  className?: string;
}) {
  const content = (
    <>
      <UserAvatar name={name} avatarUrl={avatarUrl} size={size} />
      <span className="min-w-0">{name}</span>
    </>
  );
  const classes = ["user-identity", className].filter(Boolean).join(" ");

  if (href) {
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    );
  }

  return <span className={classes}>{content}</span>;
}
