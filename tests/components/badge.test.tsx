// tests/components/badge.test.tsx

import React from "react";
import { render, screen } from "@testing-library/react";
import { Badge } from "@/components/ui/badge";

describe("Badge", () => {
  it("renders label text", () => {
    render(<Badge>High</Badge>);
    expect(screen.getByText("High")).toBeInTheDocument();
  });

  it("applies success variant styles", () => {
    render(<Badge variant="success">Low</Badge>);
    expect(screen.getByText("Low").className).toContain("emerald");
  });

  it("applies danger variant styles", () => {
    render(<Badge variant="danger">Critical</Badge>);
    expect(screen.getByText("Critical").className).toContain("red");
  });

  it("uses default variant when none specified", () => {
    render(<Badge>Default</Badge>);
    expect(screen.getByText("Default").className).toContain("slate");
  });
});
