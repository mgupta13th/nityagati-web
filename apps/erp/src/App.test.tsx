import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("foundation page", () => {
  it("renders the application name and the in-development notice", () => {
    render(<App testEnvironment />);
    expect(screen.getByRole("heading", { name: "Nityagati ERP" })).toBeInTheDocument();
    expect(screen.getByText("In development")).toBeInTheDocument();
    expect(screen.getByText(/No ERP functionality is available yet/)).toBeInTheDocument();
  });
});
