"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import { Download, X } from "lucide-react";
import { usePWAInstall } from "../../lib/pwa-install";
import { showIOSInstallInstructions, showAndroidInstallInstructions } from "./install-instructions";

const DISMISSED_KEY = "pwa-install-dismissed";

function InstallCardContent({
  onInstall,
  onDismiss,
}: {
  onInstall: () => Promise<void>;
  onDismiss: () => void;
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-lg p-4 flex items-start gap-3">
      <div className="w-10 h-10 rounded-2xl bg-[var(--brand-primary)]/10 flex items-center justify-center shrink-0">
        <Download className="w-5 h-5 text-[var(--brand-primary)]" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-black text-slate-800">Instalar Prisma Patín</p>
        <p className="text-xs text-slate-500 mt-0.5">Añade la app a tu inicio.</p>
        <button
          type="button"
          onClick={onInstall}
          className="mt-3 w-full text-xs font-bold px-3 py-2 rounded-xl text-white cursor-pointer"
          style={{ backgroundColor: "var(--brand-primary)" }}
        >
          Instalar
        </button>
      </div>
      <button type="button" onClick={onDismiss} className="p-1 text-slate-400 cursor-pointer" aria-label="Descartar">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export default function InstallPWAButton() {
  const { canInstall, isIOS, isStandalone, promptInstall } = usePWAInstall();
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    setDismissed(localStorage.getItem(DISMISSED_KEY) === "1");
  }, []);

  if (isStandalone || (!canInstall && !isIOS) || dismissed) return null;

  async function handleInstall() {
    if (isIOS) {
      await showIOSInstallInstructions();
    } else if (canInstall) {
      await promptInstall();
      if (!canInstall) await showAndroidInstallInstructions();
    }
  }

  function handleDismiss() {
    localStorage.setItem(DISMISSED_KEY, "1");
    setDismissed(true);
  }

  return (
    <div className="fixed bottom-24 md:bottom-6 left-4 right-4 md:left-auto md:right-6 md:w-80 z-50">
      <InstallCardContent onInstall={handleInstall} onDismiss={handleDismiss} />
    </div>
  );
}
