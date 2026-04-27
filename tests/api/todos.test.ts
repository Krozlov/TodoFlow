// tests/api/todos.test.ts
// Integration tests for the todos list/create route

// ── Mocks ─────────────────────────────────────────────────────────────────────

const mockFindMany = jest.fn();
const mockCount = jest.fn();
const mockTodoCreate = jest.fn();

jest.mock("@/lib/prisma", () => ({
  prisma: {
    todo: {
      findMany: (...a: unknown[]) => mockFindMany(...a),
      count: (...a: unknown[]) => mockCount(...a),
      create: (...a: unknown[]) => mockTodoCreate(...a),
    },
  },
}));

// Mock auth — authenticated user
jest.mock("@/lib/auth", () => ({
  getAuthUser: jest.fn().mockResolvedValue({
    sub: "user-1",
    email: "test@example.com",
    name: "Test",
  }),
}));

import { GET, POST } from "@/app/api/todos/route";
import { NextRequest } from "next/server";

function makeGetRequest(params: Record<string, string> = {}) {
  const url = new URL("http://localhost/api/todos");
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  return new NextRequest(url);
}

function makePostRequest(body: object) {
  return new NextRequest("http://localhost/api/todos", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  });
}

const sampleTodo = {
  id: "todo-1",
  title: "Test todo",
  description: null,
  status: "INCOMPLETE",
  priority: "MEDIUM",
  dueDate: null,
  userId: "user-1",
  createdAt: new Date(),
  updatedAt: new Date(),
};

// ─── GET /api/todos ───────────────────────────────────────────────────────────

describe("GET /api/todos", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns paginated todos", async () => {
    mockFindMany.mockResolvedValue([sampleTodo]);
    mockCount.mockResolvedValue(1);

    const res = await GET(makeGetRequest());
    expect(res.status).toBe(200);

    const body = await res.json();
    expect(body.data.todos).toHaveLength(1);
    expect(body.data.total).toBe(1);
    expect(body.data.totalPages).toBe(1);
  });

  it("passes search filter to prisma query", async () => {
    mockFindMany.mockResolvedValue([]);
    mockCount.mockResolvedValue(0);

    await GET(makeGetRequest({ search: "buy milk" }));

    const call = mockFindMany.mock.calls[0][0];
    expect(call.where.OR).toBeDefined();
    expect(call.where.OR[0].title.contains).toBe("buy milk");
  });

  it("passes status filter to prisma query", async () => {
    mockFindMany.mockResolvedValue([]);
    mockCount.mockResolvedValue(0);

    await GET(makeGetRequest({ status: "COMPLETED" }));

    const call = mockFindMany.mock.calls[0][0];
    expect(call.where.status).toBe("COMPLETED");
  });
});

// ─── POST /api/todos ──────────────────────────────────────────────────────────

describe("POST /api/todos", () => {
  beforeEach(() => jest.clearAllMocks());

  it("creates a todo and returns 201", async () => {
    mockTodoCreate.mockResolvedValue(sampleTodo);

    const req = makePostRequest({ title: "New task", priority: "HIGH" });
    const res = await POST(req);

    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.data.todo.title).toBe("Test todo");
  });

  it("returns 422 for missing title", async () => {
    const req = makePostRequest({ title: "", priority: "HIGH" });
    const res = await POST(req);
    expect(res.status).toBe(422);
  });

  it("returns 422 for invalid priority", async () => {
    const req = makePostRequest({ title: "Task", priority: "URGENT" });
    const res = await POST(req);
    expect(res.status).toBe(422);
  });
});
