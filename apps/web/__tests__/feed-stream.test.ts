/**
 * feed-stream.test.ts — Pruebas para helpers del feed WhatsApp-style (Fase B.1)
 */
import { describe, it, expect } from "vitest";
import { getDayLabel, groupPostsByDay, getBubbleAlignment } from "../lib/feed-format";

describe("Fase B.1 — Feed WhatsApp-style Helpers", () => {
  it("1. getDayLabel retorna 'HOY' para fecha actual, 'AYER' para ayer, formato fecha para más antiguo", () => {
    const now = new Date("2026-11-21T12:00:00Z");
    const today = new Date("2026-11-21T08:30:00Z");
    const yesterday = new Date("2026-11-20T19:00:00Z");
    const older = new Date("2026-11-12T10:00:00Z");

    expect(getDayLabel(today, now)).toBe("HOY");
    expect(getDayLabel(yesterday, now)).toBe("AYER");
    const olderLabel = getDayLabel(older, now);
    expect(olderLabel).not.toBe("HOY");
    expect(olderLabel).not.toBe("AYER");
    expect(olderLabel).toContain("12");
  });

  it("2. groupPostsByDay agrupa por label y mantiene orden de inserción", () => {
    const posts = [
      { id: "1", createdAt: new Date("2026-11-21T10:00:00Z"), text: "Post 1" },
      { id: "2", createdAt: new Date("2026-11-21T11:00:00Z"), text: "Post 2" },
      { id: "3", createdAt: new Date("2026-11-20T10:00:00Z"), text: "Post 3" },
    ];

    const grouped = groupPostsByDay(posts);
    expect(grouped.length).toBe(2);
    expect(grouped[0]?.posts.map((p) => p.id)).toEqual(["1", "2"]);
    expect(grouped[1]?.posts.map((p) => p.id)).toEqual(["3"]);
  });

  it("3. getBubbleAlignment(true) retorna justify-end y bg del brand", () => {
    const own = getBubbleAlignment(true);
    expect(own.wrapper).toContain("justify-end");
    expect(own.bubble).toContain("bg-[var(--brand-primary,#F472B6)]/10");
  });

  it("4. getBubbleAlignment(false) retorna justify-start y bg-white", () => {
    const other = getBubbleAlignment(false);
    expect(other.wrapper).toContain("justify-start");
    expect(other.bubble).toContain("bg-white");
  });
});
