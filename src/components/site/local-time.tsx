"use client";

import { useEffect, useState } from "react";

export function LocalTime({ timezone = "Asia/Dhaka" }: { timezone?: string }) {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const update = () => {
      try {
        setTime(
          new Intl.DateTimeFormat("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
            timeZone: timezone,
          }).format(new Date()),
        );
      } catch {
        setTime(null);
      }
    };
    update();
    const interval = window.setInterval(update, 30_000);
    return () => window.clearInterval(interval);
  }, [timezone]);

  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-[0.625rem] uppercase tracking-[0.12em]">
      <span className="size-1 rounded-full bg-emerald-500" aria-hidden />
      {time ?? "--:--"} local
    </span>
  );
}
