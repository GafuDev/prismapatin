/**
 * feed-format.ts — Formateadores y agrupadores puros para el feed WhatsApp-style.
 */

export type FeedGroup = "HOY" | "AYER" | string;

export function getDayLabel(date: Date, now: Date = new Date()): FeedGroup {
  const d = new Date(date);
  const today = new Date(now);
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);

  const sameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  if (sameDay(d, today)) return "HOY";
  if (sameDay(d, yesterday)) return "AYER";

  return new Intl.DateTimeFormat("es-CL", {
    day: "2-digit",
    month: "short",
  })
    .format(d)
    .toUpperCase()
    .replace(".", "");
}

export function groupPostsByDay<T extends { createdAt: Date | string }>(
  posts: T[],
): Array<{ label: FeedGroup; posts: T[] }> {
  const groups = new Map<FeedGroup, T[]>();
  for (const p of posts) {
    const date = typeof p.createdAt === "string" ? new Date(p.createdAt) : p.createdAt;
    const label = getDayLabel(date);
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
