import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ActivityLogsPage from "./ActivityLogsPage.jsx";

const { listActivity, listActivityActors } = vi.hoisted(() => ({
  listActivity: vi.fn(),
  listActivityActors: vi.fn()
}));
vi.mock("../services/activityService.js", () => ({ listActivity, listActivityActors }));

describe("ActivityLogsPage", () => {
  beforeEach(() => {
    listActivity.mockResolvedValue({ data: { items: [] }, pagination: { page: 1, pages: 1, total: 0 } });
    listActivityActors.mockResolvedValue([]);
  });

  it("shows action, user, and time filters for recorded events", async () => {
    render(<ActivityLogsPage />);

    expect(screen.getByRole("combobox", { name: "Filter activity type" })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Filter activity user" })).toBeInTheDocument();
    expect(screen.getByLabelText("Activity from date")).toBeInTheDocument();
    expect(await screen.findByText("No activity recorded")).toBeInTheDocument();
  });
});
