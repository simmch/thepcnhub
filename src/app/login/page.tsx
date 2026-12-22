import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { signInWithDiscord } from "@/app/actions";

export const metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const { error, next } = await searchParams;
  const destination = next?.startsWith("/") && !next.startsWith("//") ? next : "/";
  return (
    <section className="mx-auto grid min-h-[52svh] max-w-6xl items-center gap-12 md:grid-cols-2 lg:gap-24">
      <div className="max-w-lg">
        <p className="eyebrow">Member access</p>
        <h1 className="serif mt-4 text-[clamp(3.25rem,6.4vw,6.5rem)] leading-none">
          Enter <em className="text-[var(--gold-2)]">PCN Hub</em>
        </h1>
        <p className="mt-5 leading-relaxed text-muted sm:text-lg">
          Guests can read, rate, and comment. Party Chat Network members can sign in with Discord to publish stories and art, save favorites, or vote. Anyone else can sign in and request access.
        </p>
        {error ? <p role="alert" className="mt-4 text-sm text-gold">{error}</p> : null}
        <form action={signInWithDiscord} className="mt-8 max-w-sm">
          <input type="hidden" name="next" value={destination} />
          <button className="btn w-full" type="submit">Continue with Discord <ArrowUpRight size={18} aria-hidden="true" /></button>
        </form>
        <Link href="/" className="btn btn-ghost mt-3 w-full max-w-sm">Continue as guest</Link>
        <Link href="/studio/demo" className="text-link mt-5">Try the writing studio ↗</Link>
      </div>
      <Image
        src="/images/signal-stories.webp" alt="" width={1217} height={1118} loading="eager"
        className="mx-auto w-full max-w-lg" sizes="(max-width: 768px) 90vw, 42vw"
      />
    </section>
  );
}
