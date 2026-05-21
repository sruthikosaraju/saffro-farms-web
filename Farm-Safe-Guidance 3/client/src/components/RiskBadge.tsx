import { cn } from "@/lib/utils";

interface RiskBadgeProps {
  level: "Low" | "Moderate" | "High" | "Severe";
  className?: string;
}

export function RiskBadge({ level, className }: RiskBadgeProps) {
  const styles = {
    Low: "bg-green-100 text-green-800 border-green-200",
    Moderate: "bg-yellow-100 text-yellow-800 border-yellow-200",
    High: "bg-orange-100 text-orange-800 border-orange-200",
    Severe: "bg-red-100 text-red-800 border-red-200",
  };

  return (
    <span className={cn(
      "inline-flex items-center px-3 py-1 rounded-full text-sm font-bold border",
      styles[level],
      className
    )}>
      <span className={cn("w-2 h-2 rounded-full mr-2", {
        "bg-green-500": level === "Low",
        "bg-yellow-500": level === "Moderate",
        "bg-orange-500": level === "High",
        "bg-red-500": level === "Severe",
      })} />
      {level} Risk
    </span>
  );
}
