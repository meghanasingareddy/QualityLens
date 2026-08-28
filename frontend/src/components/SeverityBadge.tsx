import { cn, severityColor } from "@/lib/utils";

interface SeverityBadgeProps {
  severity: string | null;
  size?: "sm" | "md";
  className?: string;
}

export default function SeverityBadge({ severity, size = "md", className }: SeverityBadgeProps) {
  const colors = severityColor(severity);
  
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full font-medium border",
        size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-sm",
        colors,
        className
      )}
    >
      {severity ? severity.charAt(0).toUpperCase() + severity.slice(1) : "None"}
    </span>
  );
}
