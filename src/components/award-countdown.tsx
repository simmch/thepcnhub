"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

function parts(target: string) {
  const diff = Math.max(0, new Date(target).getTime() - Date.now());
  const total = Math.floor(diff / 1000);
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
    done: diff <= 0,
  };
}

export function AwardCountdown({
  target,
  label,
  doneLabel = "Voting closed",
}: {
  target: string;
  label: string;
  doneLabel?: string;
}) {
  const [time, setTime] = useState<ReturnType<typeof parts> | null>(null);
  const router = useRouter();
  const refreshed = useRef(false);

  useEffect(() => {
    let id: number;
    function tick() {
      const next = parts(target);
      setTime(next);
      if (!next.done) id = window.setTimeout(tick, 1000);
    }
    id = window.setTimeout(tick, 0);
    return () => window.clearTimeout(id);
  }, [target]);

  useEffect(() => {
    if (!time?.done || refreshed.current) return;
    refreshed.current = true;
    router.refresh();
  }, [time?.done, router]);

  if (time?.done) {
    return <p className="eyebrow">{doneLabel}</p>;
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <p className="eyebrow">{label}</p>
      <time role="timer" dateTime={target} className="text-2xl font-light tabular-nums sm:text-3xl">
        {(["days", "hours", "minutes", "seconds"] as const).map((unit) => (
          <span key={unit} className="mr-3 inline-block last:mr-0">
            {time ? String(time[unit]).padStart(2, "0") : "–"}
            <span aria-hidden="true" className="ml-0.5 text-base text-gold">{unit[0]}</span>
            <span className="sr-only"> {unit} </span>
          </span>
        ))}
      </time>
    </div>
  );
}
