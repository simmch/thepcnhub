"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, House, Images, Sparkles, Trophy, UserRound, Users } from "lucide-react";
import styles from "./app-shell.module.css";

const sections = [
  { href: "/", title: "Home", Icon: House },
  { href: "/stories", title: "Stories", Icon: BookOpen },
  { href: "/art", title: "Art", Icon: Images },
  { href: "/awards", title: "Awards", Icon: Trophy },
  { href: "/wrap-up", title: "Wrap-up", Icon: Sparkles },
  { href: "/people", title: "People", Icon: Users },
];

type NavigationProps = {
  signedIn: boolean;
  author: boolean;
  admin: boolean;
  mobile?: boolean;
};

export function SiteNavigation({ signedIn, author, admin, mobile }: NavigationProps) {
  const path = usePathname();
  function current(href: string) {
    return path === href || path.startsWith(href + "/") ? "page" : undefined;
  }

  const account = signedIn ? "/me" : "/login";
  return (
    <nav className={mobile ? styles.dock : styles.nav} aria-label="Main">
      {sections.filter((section) => !mobile || section.href !== "/people").map(({ href, title, Icon }) => (
        <Link key={href} href={href} aria-current={current(href)}>
          {mobile && <Icon size={20} strokeWidth={1.6} aria-hidden="true" />}
          {title}
        </Link>
      ))}
      {mobile ? (
        <Link href={account} aria-current={current(account)}>
          <UserRound size={20} strokeWidth={1.6} aria-hidden="true" />
          Me
        </Link>
      ) : (
        <>
          {author && <Link href="/studio" aria-current={current("/studio")}>Studio</Link>}
          {admin && <Link href="/admin" aria-current={current("/admin")}>Admin</Link>}
        </>
      )}
    </nav>
  );
}
