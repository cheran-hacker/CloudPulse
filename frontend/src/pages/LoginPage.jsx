import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Activity, Eye, EyeOff, LockKeyhole } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext.jsx";

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/overview" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    try {
      await login(form.email, form.password);
      toast.success("Signed in successfully");
      navigate(location.state?.from?.pathname || "/overview", { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to sign in");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="cp-login">
      <section className="cp-login-brand">
        <span className="cp-brand-mark"><Activity size={21} /></span>
        <strong>CloudPulse</strong>
        <p>See Everything. Detect Earlier. Respond Smarter.</p>
      </section>
      <section className="cp-login-card">
        <div className="cp-login-heading"><span><LockKeyhole size={18} /></span><div><h1>Welcome back</h1><p>Sign in to your workspace</p></div></div>
        <form onSubmit={handleSubmit}>
          <label>Email address<input type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@company.com" /></label>
          <label>Password<div className="cp-password-field"><input type={showPassword ? "text" : "password"} required minLength={8} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Enter your password" /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></label>
          <button className="cp-primary-button" disabled={submitting}>{submitting ? "Signing in..." : "Sign in"}</button>
        </form>
        <button className="cp-demo-login" type="button" onClick={() => setForm({ email: "admin@cloudpulse.demo", password: "Admin123!" })}>Use demo admin credentials</button>
      </section>
    </main>
  );
}
