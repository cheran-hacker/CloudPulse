import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import TeamPage from "./TeamPage.jsx";

const mocks = vi.hoisted(() => ({
  listTeamUsers: vi.fn(),
  listTeams: vi.fn()
}));
vi.mock("../services/teamService.js", () => mocks);

describe("TeamPage", () => {
  beforeEach(() => {
    mocks.listTeamUsers.mockResolvedValue({ data: { items: [] }, pagination: { page: 1, pages: 1, total: 0 } });
    mocks.listTeams.mockResolvedValue([]);
  });

  it("shows member administration and team management", async () => {
    render(<TeamPage />);

    expect(screen.getByRole("button", { name: /Add member/ })).toBeInTheDocument();
    expect(await screen.findByText("No team members")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Create team" })).toBeInTheDocument();
  });
});
