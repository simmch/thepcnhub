import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Maximize2 } from "lucide-react";
import { DemoImage } from "@/components/demo-shelf";
import { PrintViewer } from "@/components/print-viewer";
import { prints, stories, type DemoPrint, type DemoStory } from "@/lib/demo-edition";

type Props = { params: Promise<{ slug: string }> };

function findPiece(slug: string) {
  const piece = [...stories, ...prints].find((item) => item.slug === slug);
  if (!piece) notFound();
  return piece;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const piece = findPiece((await params).slug);
  return {
    title: `${piece.title} · Demo edition`,
    description: "paragraphs" in piece ? piece.synopsis : piece.alt,
    robots: { index: false },
  };
}

export default async function DemoPage({ params }: Props) {
  const piece = findPiece((await params).slug);
  const isStory = "paragraphs" in piece;
  const collection = isStory ? stories : prints;
  const position = collection.findIndex((item) => item.slug === piece.slug);
  const next = collection[(position + 1) % collection.length];
  const back = isStory ? "/stories#after-hours" : "/art#after-hours";

  return (
    <article className="mx-auto max-w-6xl wrap-anywhere">
      <nav aria-label="Demo edition" className="mb-8 flex flex-wrap items-center justify-between gap-x-4 border-b border-[var(--line)] pb-3">
        <Link href={back} className="text-link">
          <ArrowLeft size={18} aria-hidden="true" /> {isStory ? "Back to stories" : "Back to art"}
        </Link>
        <Link href="/#after-hours" className="text-link">After hours</Link>
      </nav>
      {isStory ? <StoryReader story={piece} /> : <PrintDetail print={piece} />}
      <footer className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] pt-6">
        <p className="eyebrow">Next demo {isStory ? "story" : "print"}</p>
        <Link href={`/demo/${next.slug}`} className="serif inline-flex min-h-11 items-center gap-4 text-3xl hover:text-gold">
          {next.title} <ArrowRight size={22} className="shrink-0" aria-hidden="true" />
        </Link>
      </footer>
    </article>
  );
}

function StoryReader({ story }: { story: DemoStory }) {
  return (
    <div className="mx-auto max-w-[42rem]">
      <header className="my-10">
        <p className="eyebrow">Demo story · {story.genre}</p>
        <h1 className="serif mt-4 text-[clamp(3.3rem,7vw,6.75rem)] leading-none">{story.title}</h1>
        <p className="mt-4 text-sm text-muted">Written by Kairi</p>
      </header>
      <div className="prose-pcn">
        {story.paragraphs.map((paragraph, index) => (
          <p key={paragraph} className={index === 0 ? "first-letter:float-left first-letter:mr-2 first-letter:text-[3.4em] first-letter:leading-[0.94] first-letter:text-gold" : undefined}>
            {paragraph}
          </p>
        ))}
      </div>
      <Link className="text-link mt-6" href={`/demo/${story.print.slug}`}>
        See the companion print, {story.print.title} <ArrowRight size={18} aria-hidden="true" />
      </Link>
    </div>
  );
}

function PrintDetail({ print }: { print: DemoPrint }) {
  const companion = stories.find((story) => story.print.slug === print.slug);
  return (
    <figure className="grid grid-cols-1 items-center gap-7 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:gap-16">
      <PrintViewer key={print.slug} width={print.width} height={print.height}>
        <DemoImage print={print} />
      </PrintViewer>
      <figcaption>
        <p className="eyebrow">Demo print · {print.medium}</p>
        <h1 className="serif mt-4 text-[clamp(3rem,6vw,5.6rem)] leading-none">{print.title}</h1>
        <p className="mt-4 text-sm text-muted">Illustrated by Kairi</p>
        <p className="my-6 max-w-[42ch] text-lg leading-relaxed">{print.note}</p>
        <div className="flex flex-col items-start gap-2">
          <a href={`/demos/${print.slug}.svg`} className="text-link">
            <Maximize2 size={17} aria-hidden="true" /> View full size
          </a>
          {companion && (
            <Link className="text-link" href={`/demo/${companion.slug}`}>
              Read {companion.title} <ArrowRight size={18} aria-hidden="true" />
            </Link>
          )}
        </div>
      </figcaption>
    </figure>
  );
}
