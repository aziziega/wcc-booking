import React from "react";

interface StatCardProps {
  title: string;
  value: string;
  description?: string;
  trend?: string;
  icon?: string;
  color?: "blue" | "emerald" | "amber" | "indigo";
}

export function StatCard({
  title,
  value,
  description,
  trend,
  icon,
  color = "blue",
}: StatCardProps) {
  const colorStyles = {
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
    amber: "bg-amber-50 text-amber-600 border-amber-100",
    indigo: "bg-indigo-50 text-indigo-600 border-indigo-100",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          {title}
        </span>
        {icon && (
          <span
            className={`flex h-9 w-9 items-center justify-center rounded-xl border text-base ${colorStyles[color]}`}
          >
            {icon}
          </span>
        )}
      </div>

      <div className="text-2xl font-extrabold text-slate-900 tracking-tight">
        {value}
      </div>

      {(description || trend) && (
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          {trend && <span className="font-semibold text-emerald-600">{trend}</span>}
          {description && <span>{description}</span>}
        </div>
      )}
    </div>
  );
}
