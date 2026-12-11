import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../context/AuthContext.jsx";
import { ThemeProvider } from "../context/ThemeContext.jsx";
import SettingsPage from "./SettingsPage.jsx";

const mocks = vi.hoisted(() => ({
  getProfile: vi.fn(),
  getPreferences: vi.fn(),
  getConfiguration: vi.fn()
}));
vi.mock("../services/settingsService.js", () => mocks);

describe("SettingsPage", () => {
  beforeEach(() => {
    localStorage.setItem("cloudpulse-user", JSON.stringify({ id: "viewer-id", email: "viewer@example.test", role: "Viewer" }));
    mocks.getProfile.mockResolvedValue({ name: "Test Viewer", email: "viewer@example.test", avatarUrl: null });
    mocks.getPreferences.mockResolvedValue({ theme: "dark", notifications: { incidents: true, system: true, email: false } });
  });

  it("shows user profile, preferences, and password security settings", async () => {
    render(<MemoryRouter><ThemeProvider><AuthProvider><SettingsPage /></AuthProvider></ThemeProvider></MemoryRouter>);

    expect(await screen.findByDisplayValue("Test Viewer")).toBeInTheDocument();
    expect(screen.getByText("Preferences & notifications")).toBeInTheDocument();
    expect(screen.getByLabelText("New password")).toBeInTheDocument();
    expect(mocks.getConfiguration).not.toHaveBeenCalled();
  });
});
