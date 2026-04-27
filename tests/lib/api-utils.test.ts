// tests/lib/api-utils.test.ts
// Unit tests for API response helper functions

import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  notFoundResponse,
} from "@/lib/api-utils";

describe("API utilities", () => {
  describe("successResponse", () => {
    it("returns 200 by default", async () => {
      const res = successResponse({ value: 42 });
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.data.value).toBe(42);
    });

    it("accepts custom status code", async () => {
      const res = successResponse({}, 201);
      expect(res.status).toBe(201);
    });
  });

  describe("errorResponse", () => {
    it("returns 400 by default", async () => {
      const res = errorResponse("Something went wrong");
      expect(res.status).toBe(400);
      const body = await res.json();
      expect(body.error).toBe("Something went wrong");
    });

    it("accepts custom status code", async () => {
      const res = errorResponse("Conflict", 409);
      expect(res.status).toBe(409);
    });
  });

  describe("unauthorizedResponse", () => {
    it("returns 401 with 'Unauthorized' message", async () => {
      const res = unauthorizedResponse();
      expect(res.status).toBe(401);
      const body = await res.json();
      expect(body.error).toBe("Unauthorized");
    });
  });

  describe("notFoundResponse", () => {
    it("returns 404 with resource name in message", async () => {
      const res = notFoundResponse("Todo");
      expect(res.status).toBe(404);
      const body = await res.json();
      expect(body.error).toContain("Todo");
    });
  });
});
