import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../context/AuthContext.jsx";
import IncidentsPage from "./IncidentsPage.jsx";

const mocks = vi.hoisted(() => ({
  listIncidents: vi.fn(),
  getIncidentAssignees: vi.fn(),
  listServices: vi.fn()
}));
vi.mock("../services/incidentService.js", () => ({
  listIncidents: mocks.listIncidents,
  getIncidentAssignees: mocks.getIncidentAssignees
}));
vi.mock("../services/serviceService.js", () => ({ listServices: mocks.listServices }));

describe("IncidentsPage", () => {
  beforeEach(() => {
    localStorage.setItem("cloudpulse-user", JSON.stringify({ id: "admin-id", role: "Admin" }));
    mocks.listIncidents.mockResolvedValue({ data: { items: [] }, pagination: { page: 1, pages: 1, total: 0 } });
    mocks.getIncidentAssignees.mockResolvedValue([]);
    mocks.listServices.mockResolvedValue({ data: { items: [] } });
  });

  it("shows incident creation and filtering to administrators", async () => {
    render(<MemoryRouter><AuthProvider><IncidentsPage /></AuthProvider></MemoryRouter>);

    expect(await screen.findByRole("button", { name: /Create incident/ })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Filter by severity" })).toBeInTheDocument();
    expect(await screen.findByText("No incidents found")).toBeInTheDocument();
  });
});
