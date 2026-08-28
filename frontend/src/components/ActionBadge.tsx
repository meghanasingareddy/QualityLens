import { cn, actionColor } from "@/lib/utils";

interface ActionBadgeProps {
  action: string | null;
  size?: "sm" | "md";
  className?: string;
}

export default function ActionBadge({ action, size = "md", className }: ActionBadgeProps) {
  const colors = actionColor(action);
  const label = action
    ? action.split("_").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")
    : "None";
    
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full font-medium border",
        size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-sm",
        colors,
        className
      )}
    >
      {label}
    </span>
  );
}
