"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { CATEGORY_META } from "@/lib/categories";
import { CATEGORY_ICON } from "./category-icon";
import type { Category } from "@/lib/types";

type CoverEvent = {
  name: string;
  code: string;
  category: Category;
  imageUrl: string | null;
};

export function EventCover({
  event,
  className,
  children,
  compact = false,
}: {
  event: CoverEvent;
  className?: string;
  children?: React.ReactNode;
  compact?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const meta = CATEGORY_META[event.category];
  const Icon = CATEGORY_ICON[event.category];
  const showImage = event.imageUrl && !failed;

  return (
    <div
      className={cn(
        "relative isolate overflow-hidden bg-gradient-to-br",
        meta.gradient,
        className,
      )}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={event.imageUrl ?? ""}
          alt=""
          aria-hidden="true"
          loading="lazy"
          onError={() => setFailed(true)}
          className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
      ) : (
        <>
          {!compact && (
            <Icon
              aria-hidden="true"
              className="absolute -right-6 -bottom-8 size-44 text-white/20"
              strokeWidth={1}
            />
          )}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(255,255,255,0.28),transparent_55%)]" />
        </>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />
      {!compact && (
        <span className="absolute right-4 bottom-3 font-mono text-[0.7rem] font-medium tracking-[0.18em] text-white/80 uppercase">
          {event.code}
        </span>
      )}
      {children}
    </div>
  );
}