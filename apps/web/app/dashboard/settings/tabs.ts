/**
 * tabs.ts — Definicion centralizada de pestanas para Configuracion segun rol.
 */
import type * as React from "react";
import { UserCircle, Building2, Shield, CreditCard, Megaphone } from "lucide-react";

export interface SettingsTab {
  href: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
}

export const ALL_TABS = {
  account: { href: "/dashboard/settings/account", label: "Mi Cuenta", icon: UserCircle },
  profile: { href: "/dashboard/settings/profile", label: "Perfil del Club", icon: Building2 },
  banners: { href: "/dashboard/settings/banners", label: "Banners", icon: Megaphone },
  security: { href: "/dashboard/settings/security", label: "Seguridad", icon: Shield },
  subscription: { href: "/dashboard/settings/subscription", label: "Suscripción", icon: CreditCard },
} as const;

export function getTabsForRole(role?: string): SettingsTab[] {
  if (role === "MEMBER" || role === "COACH") {
    return [ALL_TABS.account, ALL_TABS.security];
  }
  return [
    ALL_TABS.account,
    ALL_TABS.profile,
    ALL_TABS.banners,
    ALL_TABS.security,
    ALL_TABS.subscription,
  ];
}
