/**
 * tabs.ts — Definicion centralizada de pestanas para Configuracion segun rol.
 */
import type * as React from "react";
import { UserCircle, Building2, Shield, CreditCard, Megaphone, Users } from "lucide-react";
import { canAccessSettings } from "../../../lib/permissions";

export interface SettingsTab {
  href: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
}

export const ALL_TABS = {
  account: { href: "/dashboard/settings/account", label: "Mi Cuenta", icon: UserCircle },
  profile: { href: "/dashboard/settings/profile", label: "Perfil del Club", icon: Building2 },
  banners: { href: "/dashboard/settings/banners", label: "Banners", icon: Megaphone },
  groups: { href: "/dashboard/settings/groups", label: "Grupos", icon: Users },
  security: { href: "/dashboard/settings/security", label: "Seguridad", icon: Shield },
  subscription: { href: "/dashboard/settings/subscription", label: "Suscripción", icon: CreditCard },
} as const;

export function getTabsForRole(role?: string): SettingsTab[] {
  const tabs: SettingsTab[] = [];
  if (canAccessSettings(role, "account")) tabs.push(ALL_TABS.account);
  if (canAccessSettings(role, "profile")) tabs.push(ALL_TABS.profile);
  if (canAccessSettings(role, "banners")) tabs.push(ALL_TABS.banners);
  if (canAccessSettings(role, "groups")) tabs.push(ALL_TABS.groups);
  if (canAccessSettings(role, "security")) tabs.push(ALL_TABS.security);
  if (canAccessSettings(role, "subscription")) tabs.push(ALL_TABS.subscription);
  return tabs;
}
