import React from "react";
import { Badge } from "@/components/ui/badge";

interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const normalizedStatus = status?.toLowerCase() || "";
  
  let variant: "default" | "secondary" | "destructive" | "outline" = "outline";
  let className = "";

  if (["active", "completed", "approved"].includes(normalizedStatus)) {
    className = "bg-green-500/10 text-green-500 hover:bg-green-500/20 border-green-500/20";
  } else if (["failed", "rejected"].includes(normalizedStatus)) {
    variant = "destructive";
  } else if (["running", "pending"].includes(normalizedStatus)) {
    className = "bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20 border-yellow-500/20";
  } else {
    variant = "secondary";
  }

  return (
    <Badge variant={variant} className={className}>
      {status}
    </Badge>
  );
}
