import { Link } from "react-router-dom";
import { ArrowRight, Code2, Layers, Shield } from "lucide-react";

const principles = [
  {
    icon: Layers,
    title: "Unified Operational Context",
    desc: "When an incident occurs, responders should not have to jump across four disconnected tools to find the owning team, service dependencies, and recent changes."
  },
  {
    icon: Shield,
    title: "Security & Auditability First",
    desc: "Role-based access control, strict request field allow-listing, token-version invalidation on password changes, and immutable activity logs are built into the core."
  },
  {
    icon: Code2,
    title: "Extensible Provider Architecture",
    desc: "CloudPulse separates telemetry ingestion behind a clean TelemetryProvider interface so simulated demo streams can be swapped for real cloud integrations cleanly."
  }
];

export default function AboutPage() {
  return (
    <div className="cp-public-page">
      <section className="cp-public-hero-sm">
        <div className="cp-public-container">
          <span className="cp-eyebrow">About CloudPulse</span>
          <h1>Built for clarity under operational pressure</h1>
          <p>
            CloudPulse was designed to give engineering, SRE, and platform teams a fast, reliable, and transparent
            control plane for infrastructure health and incident coordination.
          </p>
        </div>
      </section>

      <section className="cp-public-section">
        <div className="cp-public-container cp-rbac-grid">
          {principles.map(({ icon: Icon, title, desc }) => (
            <article key={title} className="cp-rbac-card">
              <Icon size={22} />
              <h3>{title}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="cp-public-section cp-section-alt">
        <div className="cp-public-container cp-final-cta">
          <h2>Want to discuss architecture or integrations?</h2>
          <p>Reach out through our contact form or sign in to explore the workspace directly.</p>
          <div className="cp-hero-ctas">
            <Link to="/contact" className="cp-action-button cp-btn-lg">
              Contact Us <ArrowRight size={16} />
            </Link>
            <Link to="/login" className="cp-btn-secondary cp-btn-lg">
              Sign In
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
