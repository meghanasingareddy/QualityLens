import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return "N/A";
  try {
    return format(new Date(dateString), "PP pp");
  } catch (e) {
    return "Invalid Date";
  }
}

export function severityColor(severity: string | null): string {
  switch (severity) {
    case "low":
      return "bg-severity-low-light text-severity-low-text border-severity-low";
    case "medium":
      return "bg-severity-medium-light text-severity-medium-text border-severity-medium";
    case "high":
    case "critical":
      return "bg-severity-high-light text-severity-high-text border-severity-high";
    default:
      return "bg-slate-100 text-slate-800 border-slate-300";
  }
}

export function actionColor(action: string | null): string {
  switch (action) {
    case "accept":
      return "bg-green-100 text-green-800 border-green-300";
    case "rework":
      return "bg-amber-100 text-amber-800 border-amber-300";
    case "reject":
      return "bg-red-100 text-red-800 border-red-300";
    case "manual_review":
      return "bg-blue-100 text-blue-800 border-blue-300";
    default:
      return "bg-slate-100 text-slate-800 border-slate-300";
  }
}

export function defectTypeLabel(type: string): string {
  return type
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
