import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import MonitoringPage from "./MonitoringPage.jsx";

const { getTelemetry } = vi.hoisted(() => ({ getTelemetry: vi.fn() }));
vi.mock("../services/monitoringService.js", () => ({ getTelemetry }));

describe("MonitoringPage", () => {
  beforeEach(() => {
    getTelemetry.mockResolvedValue({
      mode: "simulated",
      source: "CloudPulse deterministic demo simulator",
      range: "24h",
      rangeLabel: "Last 24 hours",
      generatedAt: "2026-12-11T00:00:00.000Z",
      points: [{
        timestamp: "2026-12-11T00:00:00.000Z", cpu: 45, memory: 55, disk: 62,
        networkIn: 340, networkOut: 210, responseTime: 175, errorRate: 0.3, uptime: 99.96
      }]
    });
  });

  it("shows simulated-data disclosure and selectable time ranges", async () => {
    render(<MonitoringPage />);

    expect(screen.getByText(/SIMULATED DATA/)).toBeInTheDocument();
    expect(await screen.findByText(/CloudPulse deterministic demo simulator/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "7d" })).toBeInTheDocument();
    await waitFor(() => expect(getTelemetry).toHaveBeenCalledWith("24h"));
  });
});
