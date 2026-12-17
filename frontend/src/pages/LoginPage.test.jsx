import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext.jsx";
import LoginPage from "./LoginPage.jsx";
import * as authService from "../services/authService.js";

vi.mock("../services/authService.js", () => ({
  login: vi.fn(),
  getCurrentUser: vi.fn()
}));

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={["/login"]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/overview" element={<h1>Overview dashboard</h1>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe("LoginPage three-role authentication", () => {
  afterEach(() => cleanup());
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it("populates demo credentials when selecting Administrator, Engineer, or Viewer without auto-signing in", () => {
    renderLogin();

    expect(screen.getByRole("heading", { name: "Welcome to CloudPulse" })).toBeInTheDocument();
    expect(screen.getByText("Choose your workspace and access your cloud operations.")).toBeInTheDocument();

    const emailInput = screen.getByLabelText("Email address");
    const passwordInput = screen.getByLabelText("Password");

    fireEvent.click(screen.getByRole("button", { name: /Engineer/i }));
    expect(emailInput).toHaveValue("engineer@cloudpulse.demo");
    expect(passwordInput).toHaveValue("Engineer123!");
    expect(authService.login).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: /Viewer/i }));
    expect(emailInput).toHaveValue("viewer@cloudpulse.demo");
    expect(passwordInput).toHaveValue("Viewer123!");
    expect(authService.login).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: /Administrator/i }));
    expect(emailInput).toHaveValue("admin@cloudpulse.demo");
    expect(passwordInput).toHaveValue("Admin123!");
    expect(authService.login).not.toHaveBeenCalled();
  });

  it("shows validation error for missing fields and displays backend error on invalid credentials", async () => {
    renderLogin();

    fireEvent.click(screen.getByRole("button", { name: /Sign In/i }));
    expect(screen.getByRole("alert")).toHaveTextContent("Please enter both your email address and password.");
    expect(authService.login).not.toHaveBeenCalled();

    authService.login.mockRejectedValueOnce({
      response: { status: 401, data: { message: "Email or password is incorrect" } }
    });

    fireEvent.click(screen.getByRole("button", { name: /Engineer/i }));
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "WrongPassword!" } });
    fireEvent.click(screen.getByRole("button", { name: /Sign In/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Email or password is incorrect");
    });
    expect(screen.queryByRole("heading", { name: "Overview dashboard" })).not.toBeInTheDocument();
  });

  it("authenticates and redirects to the dashboard when backend returns a valid session", async () => {
    authService.login.mockResolvedValueOnce({
      token: "jwt-token",
      user: { id: "u1", name: "Sam Rivera", email: "engineer@cloudpulse.demo", role: "Engineer" }
    });

    renderLogin();
    fireEvent.click(screen.getByRole("button", { name: /Engineer/i }));
    fireEvent.click(screen.getByRole("button", { name: /Sign In/i }));

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Overview dashboard" })).toBeInTheDocument();
    });
    expect(authService.login).toHaveBeenCalledWith("engineer@cloudpulse.demo", "Engineer123!");
  });
});
