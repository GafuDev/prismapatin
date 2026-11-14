#!/usr/bin/env node
/* eslint-disable no-undef */
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

function walk(dir, cb) {
  if (!fs.existsSync(dir)) return;
  for (const f of fs.readdirSync(dir)) {
    const full = path.join(dir, f);
    if (["node_modules", ".next", "dist", "coverage"].includes(f)) continue;
    const stat = fs.statSync(full);
    if (stat.isDirectory()) walk(full, cb);
    else if (/\.(tsx|ts|jsx|js|mjs)$/.test(f)) cb(full);
  }
}

const state = {
  v288c1: {
    bottomNavExists: fs.existsSync("apps/web/components/dashboard/BottomNav.tsx"),
    sidebarHasDrawer: fs.existsSync("apps/web/components/dashboard/Sidebar.tsx") &&
      fs.readFileSync("apps/web/components/dashboard/Sidebar.tsx", "utf8").includes("md:hidden"),
    layoutHasPb24: fs.existsSync("apps/web/app/dashboard/layout.tsx") &&
      fs.readFileSync("apps/web/app/dashboard/layout.tsx", "utf8").includes("pb-24"),
  },
  v288c2: {
    hardcodedColors: [],
    usingBrandVars: false,
  },
  v288c3: {
    statusBadgeExists: fs.existsSync("apps/web/components/ui/StatusBadge.tsx"),
    usedInMission: fs.existsSync("apps/web/app/dashboard/missions/manage") &&
      fs.readFileSync("apps/web/app/dashboard/missions/manage/MissionManager.tsx", "utf8").includes("StatusBadge") || false,
  },
  v288c4: {
    patinadoraInDashboard: [],
    displayNameVisible: false,
  },
  v288c5: {
    superAdminDarkBg: [],
    clubProfileHasUploader: fs.existsSync("apps/web/app/dashboard/settings/profile/ClubProfileForm.tsx") &&
      fs.readFileSync("apps/web/app/dashboard/settings/profile/ClubProfileForm.tsx", "utf8").includes("ClubLogoUploader"),
    loginHasAutocomplete: fs.existsSync("apps/web/app/auth/login/LoginForm.tsx") &&
      fs.readFileSync("apps/web/app/auth/login/LoginForm.tsx", "utf8").includes('autoComplete="current-password"'),
  },
};

walk("apps/web", (file) => {
  const content = fs.readFileSync(file, "utf8");
  if (file.includes(".test.")) return;

  const colorMatches = content.match(/#(F472B6|A78BFA|FBBF24)/gi);
  if (colorMatches) state.v288c2.hardcodedColors.push(`${file} (${colorMatches.length})`);

  if (content.includes("var(--brand-primary)")) state.v288c2.usingBrandVars = true;

  if (content.includes("patinadora") && !file.includes("(public)")) {
    state.v288c4.patinadoraInDashboard.push(file);
  }
});

walk("apps/web/app/super-admin", (file) => {
  const content = fs.readFileSync(file, "utf8");
  if (content.match(/bg-slate-950|bg-slate-900|bg-black/)) {
    state.v288c5.superAdminDarkBg.push(file);
  }
});

// Display name
if (fs.existsSync("apps/web/app/dashboard/profile/page.tsx")) {
  state.v288c4.displayNameVisible = fs
    .readFileSync("apps/web/app/dashboard/profile/page.tsx", "utf8")
    .includes("member.displayName");
}

console.log("\n═══════════════════════════════════════════");
console.log("  AUDITORÍA V2.8C");
console.log("═══════════════════════════════════════════\n");

console.log("V2.8C.1 — Mobile First");
console.log(`  BottomNav.tsx:      ${state.v288c1.bottomNavExists ? "✅" : "❌"}`);
console.log(`  Sidebar drawer:     ${state.v288c1.sidebarHasDrawer ? "✅" : "❌"}`);
console.log(`  Layout pb-24:       ${state.v288c1.layoutHasPb24 ? "✅" : "❌"}\n`);

console.log("V2.8C.2 — Theme Compliance");
console.log(`  Usando brand vars:  ${state.v288c2.usingBrandVars ? "✅" : "❌"}`);
console.log(`  Colores restantes:  ${state.v288c2.hardcodedColors.length === 0 ? "✅ 0" : `❌ ${state.v288c2.hardcodedColors.length} archivos`}`);
if (state.v288c2.hardcodedColors.length > 0) {
  state.v288c2.hardcodedColors.slice(0, 10).forEach((f) => console.log(`    - ${f}`));
  if (state.v288c2.hardcodedColors.length > 10) console.log(`    ... y ${state.v288c2.hardcodedColors.length - 10} más`);
}
console.log();

console.log("V2.8C.3 — StatusBadge");
console.log(`  Componente:         ${state.v288c3.statusBadgeExists ? "✅" : "❌"}`);
console.log(`  En MissionManager:  ${state.v288c3.usedInMission ? "✅" : "❌"}\n`);

console.log("V2.8C.4 — Copy Neutral");
console.log(`  "patinadora":       ${state.v288c4.patinadoraInDashboard.length === 0 ? "✅ 0" : `❌ ${state.v288c4.patinadoraInDashboard.length} archivos`}`);
if (state.v288c4.patinadoraInDashboard.length > 0) {
  state.v288c4.patinadoraInDashboard.slice(0, 5).forEach((f) => console.log(`    - ${f}`));
}
console.log(`  displayName en perfil: ${state.v288c4.displayNameVisible ? "✅" : "❌"}\n`);

console.log("V2.8C.5 — Super Admin Fixes");
console.log(`  Fondo oscuro:       ${state.v288c5.superAdminDarkBg.length === 0 ? "✅ 0" : `❌ ${state.v288c5.superAdminDarkBg.length} archivos`}`);
console.log(`  ClubLogoUploader:   ${state.v288c5.clubProfileHasUploader ? "❌ aún presente" : "✅ quitado"}`);
console.log(`  Login autocomplete: ${state.v288c5.loginHasAutocomplete ? "✅" : "❌"}\n`);

// Git status resumen
try {
  const status = execSync("git status --porcelain", { encoding: "utf8" });
  const modified = status.split("\n").filter(Boolean).length;
  console.log(`Git: ${modified} archivos modificados sin commitear\n`);
} catch {
  // Ignorar errores del comando git (no crítico)
}

console.log("═══════════════════════════════════════════\n");