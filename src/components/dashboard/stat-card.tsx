import React from "react";
import {
  Wallet,
  CalendarDays,
  Clock,
  Camera,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

type StatIconName = "wallet" | "calendar" | "clock" | "camera" | "shield" | "sparkles";

interface StatCardProps {
  title: string;
  value: string;
  description?: string;
  trend?: string;
  iconName?: StatIconName;
  color?: "rose" | "emerald" | "amber" | "stone";
}

const iconMap = {
  wallet: Wallet,
  calendar: CalendarDays,
  clock: Clock,
  camera: Camera,
  shield: ShieldCheck,
  sparkles: Sparkles,
};

export function StatCard({
  title,
  value,
  description,
  trend,
  iconName,
  color = "stone",
}: StatCardProps) {
  const colorStyles = {
    rose: "bg-rose-50 text-rose-700 border-rose-200",
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
    amber: "bg-amber-50 text-amber-800 border-amber-200",
    stone: "bg-stone-100 text-stone-700 border-stone-200",
  };

  const IconComponent = iconName ? iconMap[iconName] : null;

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-5 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-stone-600 uppercase tracking-wide">
          {title}
        </span>
        {IconComponent && (
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${colorStyles[color]}`}
          >
            <IconComponent className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
      </div>

      <div className="text-2xl font-bold text-stone-900 tracking-tight">{value}</div>

      {(description || trend) && (
        <div className="flex items-center gap-1.5 text-xs text-stone-600">
          {trend && <span className="font-semibold text-emerald-700">{trend}</span>}
          {description && <span>{description}</span>}
        </div>
      )}
    </div>
  );
}
