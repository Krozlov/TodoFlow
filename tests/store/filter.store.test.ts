// tests/store/filter.store.test.ts
// Unit tests for the Zustand filter store

import { useFilterStore } from "@/store/filter.store";

// Reset store between tests
beforeEach(() => {
  useFilterStore.getState().resetFilters();
});

describe("useFilterStore", () => {
  it("has correct initial state", () => {
    const state = useFilterStore.getState();
    expect(state.search).toBe("");
    expect(state.status).toBe("ALL");
    expect(state.priority).toBe("ALL");
    expect(state.page).toBe(1);
    expect(state.pageSize).toBe(10);
  });

  it("setSearch updates search and resets page", () => {
    const { setSearch } = useFilterStore.getState();
    useFilterStore.setState({ page: 3 });
    setSearch("buy milk");
    const state = useFilterStore.getState();
    expect(state.search).toBe("buy milk");
    expect(state.page).toBe(1); // reset
  });

  it("setStatus updates status and resets page", () => {
    const { setStatus } = useFilterStore.getState();
    useFilterStore.setState({ page: 5 });
    setStatus("COMPLETED");
    const state = useFilterStore.getState();
    expect(state.status).toBe("COMPLETED");
    expect(state.page).toBe(1);
  });

  it("setPriority updates priority and resets page", () => {
    const { setPriority } = useFilterStore.getState();
    useFilterStore.setState({ page: 2 });
    setPriority("HIGH");
    const state = useFilterStore.getState();
    expect(state.priority).toBe("HIGH");
    expect(state.page).toBe(1);
  });

  it("setPage updates only the page", () => {
    const { setPage } = useFilterStore.getState();
    setPage(4);
    expect(useFilterStore.getState().page).toBe(4);
  });

  it("resetFilters restores defaults", () => {
    useFilterStore.setState({ search: "test", status: "COMPLETED", page: 5 });
    useFilterStore.getState().resetFilters();
    const state = useFilterStore.getState();
    expect(state.search).toBe("");
    expect(state.status).toBe("ALL");
    expect(state.page).toBe(1);
  });
});
