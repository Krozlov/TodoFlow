// tests/lib/validations.test.ts
// Unit tests for all Zod validation schemas

import {
  registerSchema,
  loginSchema,
  createTodoSchema,
  updateTodoSchema,
  todoFiltersSchema,
} from "@/lib/validations";

// ─── Register ─────────────────────────────────────────────────────────────────

describe("registerSchema", () => {
  const valid = {
    name: "Jane Smith",
    email: "jane@example.com",
    password: "Password1",
  };

  it("accepts valid input", () => {
    expect(() => registerSchema.parse(valid)).not.toThrow();
  });

  it("normalises email to lowercase", () => {
    const result = registerSchema.parse({ ...valid, email: "JANE@EXAMPLE.COM" });
    expect(result.email).toBe("jane@example.com");
  });

  it("rejects name shorter than 2 chars", () => {
    expect(() => registerSchema.parse({ ...valid, name: "J" })).toThrow();
  });

  it("rejects invalid email", () => {
    expect(() => registerSchema.parse({ ...valid, email: "not-an-email" })).toThrow();
  });

  it("rejects password without uppercase", () => {
    expect(() => registerSchema.parse({ ...valid, password: "password1" })).toThrow();
  });

  it("rejects password without number", () => {
    expect(() => registerSchema.parse({ ...valid, password: "Password" })).toThrow();
  });

  it("rejects password shorter than 8 chars", () => {
    expect(() => registerSchema.parse({ ...valid, password: "Pas1" })).toThrow();
  });
});

// ─── Login ────────────────────────────────────────────────────────────────────

describe("loginSchema", () => {
  it("accepts valid credentials", () => {
    expect(() =>
      loginSchema.parse({ email: "user@example.com", password: "anypass" })
    ).not.toThrow();
  });

  it("rejects empty password", () => {
    expect(() =>
      loginSchema.parse({ email: "user@example.com", password: "" })
    ).toThrow();
  });
});

// ─── Create Todo ──────────────────────────────────────────────────────────────

describe("createTodoSchema", () => {
  it("accepts minimal valid todo", () => {
    const result = createTodoSchema.parse({ title: "Buy milk" });
    expect(result.title).toBe("Buy milk");
    expect(result.priority).toBe("MEDIUM"); // default
  });

  it("trims whitespace from title", () => {
    const result = createTodoSchema.parse({ title: "  Buy milk  " });
    expect(result.title).toBe("Buy milk");
  });

  it("rejects empty title", () => {
    expect(() => createTodoSchema.parse({ title: "" })).toThrow();
  });

  it("rejects title exceeding 200 chars", () => {
    expect(() =>
      createTodoSchema.parse({ title: "a".repeat(201) })
    ).toThrow();
  });

  it("accepts all priority values", () => {
    for (const priority of ["LOW", "MEDIUM", "HIGH"] as const) {
      expect(() => createTodoSchema.parse({ title: "Task", priority })).not.toThrow();
    }
  });

  it("rejects invalid priority", () => {
    expect(() =>
      createTodoSchema.parse({ title: "Task", priority: "URGENT" })
    ).toThrow();
  });
});

// ─── Update Todo ──────────────────────────────────────────────────────────────

describe("updateTodoSchema", () => {
  it("allows partial updates", () => {
    expect(() =>
      updateTodoSchema.parse({ status: "COMPLETED" })
    ).not.toThrow();
  });

  it("allows updating just the title", () => {
    expect(() =>
      updateTodoSchema.parse({ title: "New title" })
    ).not.toThrow();
  });

  it("accepts empty object (no-op update)", () => {
    expect(() => updateTodoSchema.parse({})).not.toThrow();
  });
});

// ─── Todo Filters ─────────────────────────────────────────────────────────────

describe("todoFiltersSchema", () => {
  it("applies sensible defaults", () => {
    const result = todoFiltersSchema.parse({});
    expect(result.status).toBe("ALL");
    expect(result.priority).toBe("ALL");
    expect(result.page).toBe(1);
    expect(result.pageSize).toBe(10);
  });

  it("coerces page/pageSize from strings", () => {
    const result = todoFiltersSchema.parse({ page: "3", pageSize: "20" });
    expect(result.page).toBe(3);
    expect(result.pageSize).toBe(20);
  });

  it("rejects pageSize above 100", () => {
    expect(() => todoFiltersSchema.parse({ pageSize: "200" })).toThrow();
  });
});
