import { Star } from "lucide-react";
import { rateTarget } from "@/app/actions";

export function RatingForm({
  targetType,
  targetId,
  average,
}: {
  targetType: "work" | "artwork";
  targetId: number;
  average?: number | null;
}) {
  return (
    <form action={rateTarget} className="w-full max-w-[17rem]">
      <input type="hidden" name="target_type" value={targetType} />
      <input type="hidden" name="target_id" value={targetId} />
      <fieldset className="min-w-0">
        <legend className="mb-3 w-full text-sm">
          <span className="flex flex-wrap justify-between gap-x-2">
            Rate this {targetType === "work" ? "story" : "piece"}
            {average ? <span className="text-[var(--muted)]">{average.toFixed(1)} average</span> : null}
          </span>
        </legend>
        <div className="grid grid-cols-5 gap-2">
          {[1, 2, 3, 4, 5].map((stars) => (
            <button
              key={stars}
              className="flex min-h-11 items-center justify-center gap-1 rounded-full border border-[var(--line)] text-sm tabular-nums transition-colors hover:border-[var(--gold)] hover:bg-[var(--bg-soft)]"
              aria-label={`Rate ${stars} ${stars === 1 ? "star" : "stars"}`}
              name="stars"
              value={stars}
              type="submit"
            >
              {stars}
              <Star aria-hidden="true" size={13} className="fill-current text-[var(--gold)]" />
            </button>
          ))}
        </div>
      </fieldset>
    </form>
  );
}
