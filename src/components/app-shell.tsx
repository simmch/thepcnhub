import Image from "next/image";
import Link from "next/link";
import { ArrowUp, ArrowUpRight, Bell } from "lucide-react";
import { getCurrentProfile } from "@/lib/session";
import { UserAvatar } from "./user-avatar";
import { SiteNavigation } from "./site-navigation";
import styles from "./app-shell.module.css";

export function Brand() {
  return (
    <Link className={styles.brand} href="/" aria-label="PCN Hub home">
      <Image src="/images/party-chat-network.png" width={76} height={76} alt="" loading="eager" />
      <span>PCN Hub</span>
    </Link>
  );
}

export async function AppShell({ children }: { children: React.ReactNode }) {
  const profile = await getCurrentProfile();
  const access = {
    signedIn: Boolean(profile),
    author: Boolean(profile?.is_author),
    admin: Boolean(profile?.is_admin),
  };

  return (
    <div className={styles.shell} id="top">
      <a className={styles.skip} href="#main">Skip to content</a>
      <header className={styles.header}>
        <div className={`frame ${styles.bar}`}>
          <Brand />
          <SiteNavigation {...access} />
          <div className={styles.account}>
            {profile ? (
              <>
                <Link href="/notifications" className={styles.bell} aria-label="Notifications">
                  <Bell size={19} />
                </Link>
                <Link href="/me" className={styles.signIn}>
                  <UserAvatar name={profile.display_name} avatarUrl={profile.avatar_url} />
                  <span>{profile.display_name}</span>
                </Link>
              </>
            ) : (
              <Link href="/login" className={styles.signIn}>
                Sign in <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </header>
      <main className={`frame ${styles.main}`} id="main" tabIndex={-1}>{children}</main>
      <footer className={`frame ${styles.footer}`}>
        <Brand />
        <span>© 2026 Party Chat Network</span>
        <a href="#top">Back to top <ArrowUp size={16} aria-hidden="true" /></a>
      </footer>
      <SiteNavigation {...access} mobile />
    </div>
  );
}
