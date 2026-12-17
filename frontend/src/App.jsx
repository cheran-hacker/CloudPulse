import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import ProtectedRoute from "./routes/ProtectedRoute.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import AppShell from "./layouts/AppShell.jsx";
import PublicLayout from "./layouts/PublicLayout.jsx";
import HomePage from "./pages/public/HomePage.jsx";

const FeaturesPage = lazy(() => import("./pages/public/FeaturesPage.jsx"));
const PlatformPage = lazy(() => import("./pages/public/PlatformPage.jsx"));
const AboutPage = lazy(() => import("./pages/public/AboutPage.jsx"));
const ContactPage = lazy(() => import("./pages/public/ContactPage.jsx"));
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
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <Suspense fallback={<div className="cp-route-loading" role="status">Loading CloudPulse workspace...</div>}>
              <Routes>
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/features" element={<FeaturesPage />} />
                  <Route path="/platform" element={<PlatformPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                </Route>
                <Route path="/login" element={<LoginPage />} />
                <Route element={<ProtectedRoute />}>
                  <Route element={<AppShell />}>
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
                  </Route>
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </AuthProvider>
        <Toaster position="bottom-right" />
      </ThemeProvider>
    </MotionConfig>
  );
}
