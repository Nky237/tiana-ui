import { errorResponse } from "@/lib/errors/app-error";
import { getServiceStatus } from "@/services/status-service";

/**
 * GET /api/status: the browser's way to the backend's health (BFF, ADR 0005). Failures answer
 * with the safe error shape and status code; nothing from the backend leaks through.
 */
export async function GET(request: Request): Promise<Response> {
  try {
    const status = await getServiceStatus(request.signal);
    return Response.json(status, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return errorResponse(error);
  }
}
