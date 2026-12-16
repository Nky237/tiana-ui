import { z } from "zod";

/**
 * The status shape, shared by the server (checking the backend's answer) and the browser
 * (checking our Route Handler's answer): one definition, so they can't drift apart.
 */
export const ServiceStatus = z.object({
  status: z.enum(["operational", "degraded", "down"]),
  checkedAt: z.iso.datetime(),
});

export type ServiceStatus = z.infer<typeof ServiceStatus>;
