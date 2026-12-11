import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import AnalyticsPage from "./AnalyticsPage.jsx";

const mocks = vi.hoisted(() => ({ getAnalyticsSummary: vi.fn(), exportAnalytics: vi.fn() }));
vi.mock("../services/analyticsService.js", () => mocks);

describe("AnalyticsPage", () => {
  beforeEach(() => {
    mocks.getAnalyticsSummary.mockResolvedValue({
      range: "30d",
      availability: { percent: 99.2, operationalServices: 23, totalServices: 24, averageUptimePercent: 99.96 },
      incidents: { total: 4, bySeverity: [{ severity: "Critical", count: 1 }, { severity: "High", count: 1 }, { severity: "Medium", count: 1 }, { severity: "Low", count: 1 }], byDay: [], resolutionTimes: [] },
      resourceUtilization: [],
      responseTime: []
    });
  });

  it("shows a real report range and a CSV export action", async () => {
    render(<AnalyticsPage />);

    expect(await screen.findByText("99.2%")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Export CSV/ })).toBeEnabled();
    expect(screen.getByRole("button", { name: "90d" })).toBeInTheDocument();
  });
});
