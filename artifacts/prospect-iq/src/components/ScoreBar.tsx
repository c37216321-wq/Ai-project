import React from "react";
import { Progress } from "@/components/ui/progress";

interface ScoreBarProps {
  score: number;
  className?: string;
  showLabel?: boolean;
}

export function ScoreBar({ score, className = "", showLabel = true }: ScoreBarProps) {
  // green 80+, yellow 60-79, red <60
  let colorClass = "bg-red-500";
  if (score >= 80) {
    colorClass = "bg-green-500";
  } else if (score >= 60) {
    colorClass = "bg-yellow-500";
  }

  return (
    <div className={`flex items-center gap-3 w-full ${className}`}>
      <div className="relative w-full h-2 bg-secondary rounded-full overflow-hidden">
        <div 
          className={`absolute top-0 left-0 h-full rounded-full ${colorClass}`} 
          style={{ width: `${Math.min(100, Math.max(0, score))}%` }} 
        />
      </div>
      {showLabel && (
        <div className="text-sm font-mono font-medium min-w-[3ch] text-right">
          {score}
        </div>
      )}
    </div>
  );
}
