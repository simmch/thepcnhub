import Link from "next/link";
import { addComment } from "@/app/actions";
import { UserAvatar } from "@/components/user-avatar";
import type { CommentRow, Profile } from "@/lib/types";

export function CommentThread({
  targetType,
  targetId,
  comments,
  profile,
}: {
  targetType: string;
  targetId: number;
  comments: CommentRow[];
  profile: Profile | null;
}) {
  return (
    <section className="mt-14 border-t border-[var(--line)] pt-8 [overflow-wrap:anywhere] md:mt-20">
      <h2 className="serif text-3xl md:text-4xl">
        Comments <span className="align-top font-sans text-sm text-[var(--gold)]">({comments.length})</span>
      </h2>
      <form action={addComment} className="my-6 space-y-4">
        <input type="hidden" name="target_type" value={targetType} />
        <input type="hidden" name="target_id" value={targetId} />
        {!profile ? (
          <label className="block max-w-sm">
            <span className="mb-2 block text-sm">Your name <span className="text-[var(--muted)]">(optional)</span></span>
            <input className="input" name="guest_name" maxLength={40} placeholder="Guest" />
          </label>
        ) : null}
        <label className="block">
          <span className="mb-2 block text-sm">Leave a comment</span>
          <textarea className="input block min-h-28 resize-y" name="body" required />
        </label>
        <button className="btn" type="submit">Post comment</button>
      </form>
      {comments.map((comment) => {
        const name = comment.profiles?.display_name ?? comment.guest_name ?? "Guest";
        return (
          <article key={comment.id} className="border-t border-[var(--line)] py-6">
            <h3 className="flex items-center gap-2 text-sm font-medium text-[var(--gold)]">
              <UserAvatar name={name} avatarUrl={comment.profiles?.avatar_url} />
              {comment.profiles?.username ? (
                <Link href={`/u/${comment.profiles.username}`}>{name}</Link>
              ) : (
                <span>{name}</span>
              )}
            </h3>
            <p className="mt-2 whitespace-pre-wrap leading-relaxed">{comment.body}</p>
          </article>
        );
      })}
    </section>
  );
}
