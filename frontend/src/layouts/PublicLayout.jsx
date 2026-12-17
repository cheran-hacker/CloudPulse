import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { Activity, ArrowRight, Menu, Moon, Sun, X } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";

const navLinks = [
  { label: "Home", to: "/" },
  { label: "Features", to: "/features" },
  { label: "Platform", to: "/platform" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" }
];

export default function PublicLayout() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="cp-public-shell">
      <header className="cp-public-header">
        <div className="cp-public-container cp-public-nav-row">
          <Link to="/" className="cp-public-brand" onClick={() => setMobileOpen(false)}>
            <span className="cp-brand-mark"><Activity size={20} /></span>
            <span>CloudPulse</span>
          </Link>

          <nav className="cp-public-nav" aria-label="Public navigation">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) => `cp-public-nav-link ${isActive ? "active" : ""}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="cp-public-actions">
            <button
              type="button"
              className="cp-icon-button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <Link to="/login" className="cp-public-signin">
              {user ? "Workspace" : "Sign in"}
            </Link>
            <Link to={user ? "/overview" : "/login"} className="cp-action-button cp-public-cta">
              {user ? "Open Console" : "Get Started"}
              <ArrowRight size={15} />
            </Link>
            <button
              type="button"
              className="cp-icon-button cp-public-mobile-btn"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="cp-public-mobile-drawer">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) => `cp-public-mobile-link ${isActive ? "active" : ""}`}
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}
            <div className="cp-public-mobile-ctas">
              <Link to={user ? "/overview" : "/login"} className="cp-action-button" onClick={() => setMobileOpen(false)}>
                {user ? "Open Console" : "Get Started"}
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="cp-public-main">
        <Outlet />
      </main>

      <footer className="cp-public-footer">
        <div className="cp-public-container cp-footer-grid">
          <div className="cp-footer-brand">
            <Link to="/" className="cp-public-brand">
              <span className="cp-brand-mark"><Activity size={18} /></span>
              <span>CloudPulse</span>
            </Link>
            <p>
              Intelligent cloud infrastructure monitoring, service catalog mapping, and incident coordination in one unified workspace.
            </p>
            <small>Demo telemetry is deterministic and simulated unless a real cloud provider is integrated.</small>
          </div>

          <div className="cp-footer-col">
            <strong>Product</strong>
            <Link to="/features">Features</Link>
            <Link to="/platform">Platform</Link>
            <Link to="/login">Workspace Console</Link>
          </div>

          <div className="cp-footer-col">
            <strong>Company</strong>
            <Link to="/about">About</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/login">Sign In</Link>
          </div>

          <div className="cp-footer-col">
            <strong>Capabilities</strong>
            <span>RBAC (Admin · Engineer · Viewer)</span>
            <span>Incident Lifecycle &amp; Audit Logs</span>
            <span>Analytics &amp; CSV Export</span>
          </div>
        </div>
        <div className="cp-public-container cp-footer-bottom">
          <span>© {new Date().getFullYear()} CloudPulse. Built on the MERN stack.</span>
          <span>See Everything. Detect Earlier. Respond Smarter.</span>
        </div>
      </footer>
    </div>
  );
}
