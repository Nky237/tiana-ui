"use client";

import { useQuery } from "@tanstack/react-query";
import { CircleAlert, CircleCheck, CircleDashed } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { statusQueries } from "@/features/status/status-queries";
import type { ServiceStatus } from "@/validations/status";

import type { ReactNode } from "react";

/** The badge for each state. Every state has an icon and words, not colour alone. */
function badgeFor(state: "pending" | "error" | ServiceStatus["status"]): ReactNode {
  switch (state) {
    case "pending":
      return (
        <Badge>
          <CircleDashed aria-hidden="true" /> Checking status…
        </Badge>
      );
    case "error":
      return (
        <Badge variant="warning">
          <CircleAlert aria-hidden="true" /> Status unavailable
        </Badge>
      );
    case "operational":
      return (
        <Badge variant="success">
          <CircleCheck aria-hidden="true" /> All systems operational
        </Badge>
      );
    case "degraded":
      return (
        <Badge variant="warning">
          <CircleAlert aria-hidden="true" /> Some services degraded
        </Badge>
      );
    case "down":
      return (
        <Badge variant="danger">
          <CircleAlert aria-hidden="true" /> Service down
        </Badge>
      );
  }
}

/**
 * Example of browser-side data: polls our /api/status Route Handler (never the backend) with
 * TanStack Query. aria-live: screen readers hear when the status changes, without moving focus.
 */
export function StatusBadge() {
  const { data, isPending, isError } = useQuery(statusQueries.current());
  let state: Parameters<typeof badgeFor>[0] = "pending";
  if (isError) state = "error";
  else if (!isPending) state = data.status;
  return <div aria-live="polite">{badgeFor(state)}</div>;
}
