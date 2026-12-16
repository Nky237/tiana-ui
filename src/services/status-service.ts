import "server-only";

import { backend } from "@/services/backend";
import { ServiceStatus } from "@/validations/status";

/** The backend's current health, for the footer status badge. */
export async function getServiceStatus(signal?: AbortSignal) {
  return backend.get("/status", { schema: ServiceStatus, ...(signal ? { signal } : {}) });
}
