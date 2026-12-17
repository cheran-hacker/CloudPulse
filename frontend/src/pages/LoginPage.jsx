import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Activity, AlertCircle, ArrowLeft, CheckCircle2, Eye, EyeOff,
  Loader2, LockKeyhole, Shield, Sparkles, Wrench
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext.jsx";

const DEMO_ENABLED = import.meta.env.DEV || import.meta.env.VITE_ENABLE_DEMO_LOGIN === "true";

const ROLE_CARDS = [
  {
    id: "Admin",
    title: "Administrator",
    description: "Manage infrastructure, teams, services, incidents, and platform settings.",
    accent: "blue",
    icon: Shield,
    demoEmail: "admin@cloudpulse.demo",
    demoPassword: "Admin123!"
  },
  {
    id: "Engineer",
    title: "Engineer",
    description: "Monitor infrastructure, manage services, and respond to incidents.",
    accent: "violet",
    icon: Wrench,
    demoEmail: "engineer@cloudpulse.demo",
    demoPassword: "Engineer123!"
  },
  {
    id: "Viewer",
    title: "Viewer",
    description: "Access dashboards, monitor service health, and view reports.",
    accent: "teal",
    icon: Eye,
    demoEmail: "viewer@cloudpulse.demo",
    demoPassword: "Viewer123!"
  }
];

function getDefaultRouteForRole(role) {
  switch (role) {
    case "Admin":
    case "Engineer":
    case "Viewer":
    default:
      return "/overview";
  }
}

function getAuthErrorMessage(error) {
  if (!error.response) {
    return "Unable to reach the CloudPulse authentication server. Please verify the backend API is running.";
  }
  if (error.response.status === 503) {
    return error.response.data?.message || "Database service is currently unavailable.";
  }
  return error.response.data?.message || "Unable to sign in. Please check your credentials.";
}

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedRole, setSelectedRole] = useState(ROLE_CARDS[0]);
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  if (user) {
    return <Navigate to={getDefaultRouteForRole(user.role)} replace />;
  }

  function handleSelectRole(roleCard) {
    setSelectedRole(roleCard);
    setFormError("");
    if (DEMO_ENABLED) {
      setForm({ email: roleCard.demoEmail, password: roleCard.demoPassword });
    }
  }

  function handleUseDemoCredentials() {
    if (!DEMO_ENABLED) return;
    setFormError("");
    setForm({ email: selectedRole.demoEmail, password: selectedRole.demoPassword });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");

    const trimmedEmail = form.email.trim();
    if (!trimmedEmail || !form.password) {
      setFormError("Please enter both your email address and password.");
      return;
    }
    if (form.password.length < 8) {
      setFormError("Password must be at least 8 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const authenticatedUser = await login(trimmedEmail, form.password);
      toast.success(`Signed in as ${authenticatedUser.name} (${authenticatedUser.role})`);
      const requestedPath = location.state?.from?.pathname;
      const target = requestedPath && requestedPath !== "/login"
        ? requestedPath
        : getDefaultRouteForRole(authenticatedUser.role);
      navigate(target, { replace: true });
    } catch (error) {
      const message = getAuthErrorMessage(error);
      setFormError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  const SelectedIcon = selectedRole.icon;

  return (
    <main className="cp-auth-page">
      <div className="cp-auth-container">
        <div className="cp-auth-topbar">
          <Link to="/" className="cp-auth-brand">
            <span className="cp-brand-mark"><Activity size={20} /></span>
            <span>CloudPulse</span>
          </Link>
          <Link to="/" className="cp-login-back">
            <ArrowLeft size={14} /> Back to home
          </Link>
        </div>

        <motion.header
          className="cp-auth-header"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <h1>Welcome to CloudPulse</h1>
          <p>Choose your workspace and access your cloud operations.</p>
        </motion.header>

        <section className="cp-role-grid" aria-label="Workspace roles">
          {ROLE_CARDS.map((card) => {
            const Icon = card.icon;
            const isSelected = selectedRole.id === card.id;
            return (
              <button
                key={card.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleSelectRole(card)}
                className={`cp-role-card cp-role-${card.accent} ${isSelected ? "selected" : ""}`}
              >
                <div className="cp-role-card-top">
                  <span className="cp-role-icon"><Icon size={20} /></span>
                  {isSelected && (
                    <span className="cp-role-selected-pill">
                      <CheckCircle2 size={13} /> Selected
                    </span>
                  )}
                </div>
                <strong>{card.title}</strong>
                <p>{card.description}</p>
                {DEMO_ENABLED && (
                  <div className="cp-role-demo-meta">
                    <span>{card.demoEmail}</span>
                  </div>
                )}
              </button>
            );
          })}
        </section>

        <motion.section
          className="cp-login-card cp-auth-form-card"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.05 }}
        >
          <div className="cp-login-heading">
            <span className={`cp-role-badge-icon cp-role-${selectedRole.accent}`}>
              <SelectedIcon size={18} />
            </span>
            <div>
              <h2>Sign in · {selectedRole.title}</h2>
              <p>Authenticate with your CloudPulse workspace credentials</p>
            </div>
            <span className={`cp-selected-role-chip cp-role-${selectedRole.accent}`}>
              {selectedRole.id}
            </span>
          </div>

          {formError && (
            <div className="cp-auth-error" role="alert">
              <AlertCircle size={16} />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <label>
              Email address
              <input
                type="email"
                required
                autoComplete="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                placeholder="you@company.com"
              />
            </label>

            <label>
              Password
              <div className="cp-password-field">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(event) => setForm({ ...form, password: event.target.value })}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            <button className="cp-primary-button cp-auth-submit" type="submit" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 size={16} className="cp-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <LockKeyhole size={15} />
                  Sign In
                </>
              )}
            </button>
          </form>

          {DEMO_ENABLED && (
            <div className="cp-auth-demo-bar">
              <button
                className="cp-demo-login"
                type="button"
                onClick={handleUseDemoCredentials}
              >
                <Sparkles size={14} />
                Use demo {selectedRole.title.toLowerCase()} credentials
              </button>
              <small>Demo credentials are enabled for local/demo environments only. Backend RBAC enforces your account&apos;s actual role.</small>
            </div>
          )}
        </motion.section>
      </div>
    </main>
  );
}
