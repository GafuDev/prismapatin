/**
 * feed-format.ts — Formateadores y agrupadores puros para el feed WhatsApp-style.
 */

export type FeedGroup = "HOY" | "AYER" | string;

export function getDayLabel(date: Date, now: Date = new Date()): FeedGroup {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const yesterday = new Date(today);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);

  if (d.getTime() === today.getTime()) return "HOY";
  if (d.getTime() === yesterday.getTime()) return "AYER";

  return new Intl.DateTimeFormat("es-CL", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  })
    .format(d)
    .toUpperCase()
    .replace(".", "");
}

export function groupPostsByDay<T extends { createdAt: Date | string }>(
  posts: T[],
  now?: Date
): Array<{ label: FeedGroup; posts: T[] }> {
  const groups = new Map<FeedGroup, T[]>();
  for (const p of posts) {
    const date = typeof p.createdAt === "string" ? new Date(p.createdAt) : p.createdAt;
    const label = getDayLabel(date, now);
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label)!.push(p);
  }
  return Array.from(groups.entries()).map(([label, ps]) => ({ label, posts: ps }));
}

export function getBubbleAlignment(isOwn: boolean): {
  wrapper: string;
  bubble: string;
} {
  return isOwn
    ? {
        wrapper: "flex justify-end",
        bubble:
          "max-w-[85%] md:max-w-md bg-[var(--brand-primary,#F472B6)]/10 rounded-2xl rounded-tr-sm",
      }
    : {
        wrapper: "flex justify-start",
        bubble: "max-w-[85%] md:max-w-md bg-white border border-slate-200 rounded-2xl rounded-tl-sm",
      };
}
