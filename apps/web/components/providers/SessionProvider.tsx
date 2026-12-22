"use client";

import { SessionProvider } from "next-auth/react";
import { MotionConfig } from "framer-motion";
import React from "react";

export default function NextAuthSessionProvider({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </SessionProvider>
  );
}
