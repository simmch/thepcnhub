import Link from "next/link";
import { Trial } from "@/components/rich-editor";
export const metadata = { title: "Try the writing studio" };

export default function TrialPage(){
  return <section className="mx-auto max-w-5xl">
    <header className="studio-banner">
      <p className="eyebrow">Studio / Practice draft</p>
      <h1>Writing <em>room</em></h1>
      <p>This draft stays in this browser. <Link className="underline" href="/login">Sign in</Link> to publish. Party Chat Network members can publish right away. Anyone else can request access.</p>
    </header>
    <Trial/>
  </section>
}
