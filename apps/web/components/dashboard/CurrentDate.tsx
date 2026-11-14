"use client";

import * as React from "react";
import { useEffect, useState } from "react";

export default function CurrentDate() {
  const [dateStr, setDateStr] = useState<string>("");

  useEffect(() => {
    setDateStr(
      new Date().toLocaleDateString("es-CL", {
        weekday: "long",
        day: "numeric",
        month: "long",
      })
    );
  }, []);

  // Placeholder idéntico al server para evitar mismatch de hidratación
  return (
    <time
      className="text-xs md:text-sm text-slate-500 font-medium capitalize"
      suppressHydrationWarning
    >
      {dateStr || "…"}
    </time>
  );
}
