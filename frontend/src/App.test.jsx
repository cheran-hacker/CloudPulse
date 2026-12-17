import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App.jsx";

describe("App routing and public landing", () => {
  it("renders the public CloudPulse landing page at /", () => {
    window.history.pushState({}, "", "/");
    render(<App />);

    expect(screen.getByRole("heading", { name: "See Everything. Detect Earlier. Respond Smarter." })).toBeInTheDocument();
    const nav = screen.getByRole("navigation", { name: "Public navigation" });
    expect(within(nav).getByRole("link", { name: "Features" })).toBeInTheDocument();
    expect(within(nav).getByRole("link", { name: "Platform" })).toBeInTheDocument();
    expect(within(nav).getByRole("link", { name: "Contact" })).toBeInTheDocument();
  });

  it("renders the sign-in page at /login", () => {
    window.history.pushState({}, "", "/login");
    render(<App />);

    expect(screen.getByRole("heading", { name: "Welcome to CloudPulse" })).toBeInTheDocument();
  });
});
