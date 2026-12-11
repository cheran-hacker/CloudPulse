import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";

function renderAdminRoute(role) {
  localStorage.setItem("cloudpulse-user", JSON.stringify({ id: "test-user", role }));
  return render(
    <MemoryRouter initialEntries={["/admin"]}>
      <AuthProvider>
        <Routes>
          <Route element={<ProtectedRoute allowedRoles={["Admin"]} />}>
            <Route path="/admin" element={<h1>Admin content</h1>} />
          </Route>
          <Route path="/overview" element={<h1>Overview page</h1>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe("ProtectedRoute", () => {
  beforeEach(() => localStorage.removeItem("cloudpulse-user"));

  it("allows administrators and redirects viewers away from admin-only routes", () => {
    const { unmount } = renderAdminRoute("Admin");
    expect(screen.getByRole("heading", { name: "Admin content" })).toBeInTheDocument();

    unmount();
    renderAdminRoute("Viewer");
    expect(screen.getByRole("heading", { name: "Overview page" })).toBeInTheDocument();
  });
});
