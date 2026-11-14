import * as React from "react";
import { Check, X } from "lucide-react";
import { cn } from "../../lib/utils";

export interface StatusBadgeProps {
  active: boolean;
  activeLabel?: string;
  inactiveLabel?: string;
  onClick?: () => void;
  size?: "sm" | "md";
}

export function StatusBadge({
  active,
  activeLabel = "Activo",
  inactiveLabel = "Inactivo",
  onClick,
  size = "md",
}: StatusBadgeProps) {
  const Icon = active ? Check : X;
  const Tag = onClick ? "button" : "span";

  return (
    <Tag
      onClick={onClick}
      type={onClick ? "button" : undefined}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-bold uppercase tracking-wider transition-all select-none",
        size === "sm" ? "px-2.5 py-1 text-[10px]" : "px-3.5 py-1.5 text-xs",
        active
          ? "bg-green-100 text-green-700 border border-green-200"
          : "bg-red-100 text-red-700 border border-red-200",
        onClick
          ? "hover:opacity-80 active:scale-95 cursor-pointer min-h-[36px] sm:min-h-auto"
          : "cursor-default"
      )}
      title={onClick ? "Haga clic para alternar estado" : undefined}
    >
      <Icon className={size === "sm" ? "w-3 h-3" : "w-3.5 h-3.5"} />
      <span>{active ? activeLabel : inactiveLabel}</span>
    </Tag>
  );
}

export default StatusBadge;

