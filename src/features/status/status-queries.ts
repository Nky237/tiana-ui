import { queryOptions } from "@tanstack/react-query";

import { callRoute } from "@/lib/call-route";
import { ServiceStatus } from "@/validations/status";

/**
 * Query key and fetcher for the service status, kept together so they can't drift apart
 * (key-factory pattern from Kiranism/next-shadcn-dashboard-starter). Every component that needs
 * the status uses statusQueries.current(); they share one request and one cache entry.
 */
export const statusQueries = {
  all: () => ["status"] as const,
  current: () =>
    queryOptions({
      queryKey: [...statusQueries.all(), "current"],
      queryFn: ({ signal }) => callRoute("/api/status", { schema: ServiceStatus, signal }),
      // Check again every minute while the page is open (paused when the tab is hidden).
      refetchInterval: 60_000,
    }),
};
