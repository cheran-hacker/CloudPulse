import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import ProtectedRoute from "./routes/ProtectedRoute.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import AppShell from "./layouts/AppShell.jsx";

const OverviewPage = lazy(() => import("./pages/OverviewPage.jsx"));
const MonitoringPage = lazy(() => import("./pages/MonitoringPage.jsx"));
const InfrastructurePage = lazy(() => import("./pages/InfrastructurePage.jsx"));
const ServicesPage = lazy(() => import("./pages/ServicesPage.jsx"));
const IncidentsPage = lazy(() => import("./pages/IncidentsPage.jsx"));
const ActivityLogsPage = lazy(() => import("./pages/ActivityLogsPage.jsx"));
const AnalyticsPage = lazy(() => import("./pages/AnalyticsPage.jsx"));
const TeamPage = lazy(() => import("./pages/TeamPage.jsx"));
const SettingsPage = lazy(() => import("./pages/SettingsPage.jsx"));

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<div className="cp-route-loading" role="status">Loading CloudPulse workspace...</div>}>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route element={<ProtectedRoute />}>
                <Route element={<AppShell />}>
                  <Route path="/" element={<Navigate to="/overview" replace />} />
                  <Route path="/overview" element={<OverviewPage />} />
                  <Route path="/infrastructure" element={<InfrastructurePage />} />
                  <Route path="/services" element={<ServicesPage />} />
                  <Route path="/monitoring" element={<MonitoringPage />} />
                  <Route path="/incidents" element={<IncidentsPage />} />
                  <Route path="/activity" element={<ActivityLogsPage />} />
                  <Route element={<ProtectedRoute allowedRoles={["Admin"]} />}>
                    <Route path="/analytics" element={<AnalyticsPage />} />
                    <Route path="/team" element={<TeamPage />} />
                  </Route>
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="*" element={<Navigate to="/overview" replace />} />
                </Route>
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
      <Toaster position="bottom-right" />
    </ThemeProvider>
  );
}
