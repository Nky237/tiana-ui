import "server-only";

import { mock, type MockRoutes } from "@/lib/http/mock-fetch";

/**
 * The pretend backend used when API_MOCK=true (local development). It answers the same paths as
 * the real one, so services and pages don't know the difference. Add a route here whenever a
 * service calls a new endpoint.
 *
 * To see error screens, use these in the contact form:
 * - an email ending in @taken.example → a field error from the "backend"
 * - an email ending in @down.example → the backend is unavailable
 */
export const MOCK_ROUTES: MockRoutes = {
  "POST /contact": async (request) => {
    const body = (await request.json()) as { email?: string };
    if (body.email?.endsWith("@taken.example")) {
      return mock.problem(422, {
        title: "Invalid request",
        errors: [
          { pointer: "#/email", detail: "This address can't receive replies. Try another." },
        ],
      })(request);
    }
    if (body.email?.endsWith("@down.example")) return mock.problem(503)(request);
    return mock.json(
      { reference: `C-${crypto.randomUUID().slice(0, 8).toUpperCase()}` },
      { status: 201 },
    )(request);
  },

  "GET /status": () =>
    Response.json({ status: "operational", checkedAt: new Date().toISOString() }),
};
