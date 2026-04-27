// tests/api/auth.test.ts
// Integration-style tests for auth API routes using mocked Prisma

// ── Mocks ─────────────────────────────────────────────────────────────────────

const mockCreate = jest.fn();
const mockFindUnique = jest.fn();

jest.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      create: (...args: unknown[]) => mockCreate(...args),
      findUnique: (...args: unknown[]) => mockFindUnique(...args),
    },
  },
}));

// Mock cookie store
const mockSet = jest.fn();
const mockDelete = jest.fn();
const mockGet = jest.fn();

jest.mock("next/headers", () => ({
  cookies: () => ({
    set: mockSet,
    delete: mockDelete,
    get: mockGet,
  }),
}));

import { POST as registerHandler } from "@/app/api/auth/register/route";
import { POST as loginHandler } from "@/app/api/auth/login/route";
import { POST as logoutHandler } from "@/app/api/auth/logout/route";

function makeRequest(body: object) {
  return {
    json: async () => body,
    cookies: { get: mockGet },
    nextUrl: { searchParams: new URLSearchParams() },
  } as unknown as Request;
}

// ─── Register ─────────────────────────────────────────────────────────────────

describe("POST /api/auth/register", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns 201 and sets cookie for valid input", async () => {
    mockFindUnique.mockResolvedValue(null); // no existing user
    mockCreate.mockResolvedValue({
      id: "user-1",
      email: "test@example.com",
      name: "Test User",
    });

    const req = makeRequest({
      name: "Test User",
      email: "test@example.com",
      password: "Password1",
    });

    const res = await registerHandler(req as never);
    expect(res.status).toBe(201);

    const body = await res.json();
    expect(body.data.user.email).toBe("test@example.com");
    expect(mockSet).toHaveBeenCalledTimes(1); // cookie was set
  });

  it("returns 409 if email already exists", async () => {
    mockFindUnique.mockResolvedValue({ id: "existing" });

    const req = makeRequest({
      name: "Test User",
      email: "taken@example.com",
      password: "Password1",
    });

    const res = await registerHandler(req as never);
    expect(res.status).toBe(409);

    const body = await res.json();
    expect(body.error).toMatch(/already exists/i);
  });

  it("returns 422 for invalid input", async () => {
    const req = makeRequest({ name: "X", email: "bad", password: "weak" });
    const res = await registerHandler(req as never);
    expect(res.status).toBe(422);
  });
});

// ─── Login ────────────────────────────────────────────────────────────────────

describe("POST /api/auth/login", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns 401 for unknown email", async () => {
    mockFindUnique.mockResolvedValue(null);

    const req = makeRequest({
      email: "ghost@example.com",
      password: "Password1",
    });

    const res = await loginHandler(req as never);
    expect(res.status).toBe(401);
  });

  it("returns 422 for invalid request body", async () => {
    const req = makeRequest({ email: "not-an-email", password: "" });
    const res = await loginHandler(req as never);
    expect(res.status).toBe(422);
  });
});

// ─── Logout ───────────────────────────────────────────────────────────────────

describe("POST /api/auth/logout", () => {
  it("clears the auth cookie and returns 200", async () => {
    const res = await logoutHandler();
    expect(res.status).toBe(200);
    expect(mockDelete).toHaveBeenCalledWith("todo_auth_token");
  });
});
