import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Activity, ArrowRight, BarChart3, Boxes, CheckCircle2, ClipboardList,
  Cpu, Lock, Server, ShieldCheck, Users, Zap
} from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";

const highlights = [
  { icon: Server, title: "Infrastructure Inventory", desc: "Track VMs, containers, databases, and networks across environments with utilization metrics." },
  { icon: Boxes, title: "Service Ownership", desc: "Map microservices, environment coverage, dependencies, and health history in one catalog." },
  { icon: Activity, title: "Monitoring Center", desc: "Inspect CPU, memory, disk, latency, error rate, and uptime across selectable time ranges." },
  { icon: Zap, title: "Incident Lifecycle", desc: "Triage severity, assign engineers, log investigation notes, and capture verified resolutions." },
  { icon: BarChart3, title: "Reliability Analytics", desc: "Measure availability, MTTR by severity, and utilization trends with one-click CSV export." },
  { icon: ClipboardList, title: "Audit Activity Logs", desc: "Every login, resource change, incident update, and role edit is recorded with actor provenance." }
];

const steps = [
  { num: "01", title: "Model Infrastructure & Services", desc: "Register compute, storage, and database resources and map them to owning teams and service dependencies." },
  { num: "02", title: "Monitor Telemetry & Thresholds", desc: "Observe real-time-style simulated metrics across 1h to 30d windows with clear data provenance." },
  { num: "03", title: "Coordinate & Resolve Incidents", desc: "Move incidents through Open, Investigating, Identified, Monitoring, and Resolved with full auditability." }
];

const previewPoints = [34, 42, 39, 54, 49, 63, 58, 72, 66, 52, 47, 44];

export default function HomePage() {
  const { user } = useAuth();
  const primaryCta = user ? "/overview" : "/login";

  return (
    <div className="cp-landing">
      {/* Hero */}
      <section className="cp-hero">
        <div className="cp-public-container cp-hero-grid">
          <motion.div
            className="cp-hero-copy"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <span className="cp-hero-pill">
              <span className="cp-hero-dot" />
              Enterprise Cloud Observability &amp; Incident Response
            </span>
            <h1>See Everything. Detect Earlier. Respond Smarter.</h1>
            <p className="cp-hero-sub">
              CloudPulse unifies infrastructure inventory, service dependency mapping, telemetry monitoring,
              and role-enforced incident management into a single high-clarity engineering workspace.
            </p>
            <div className="cp-hero-ctas">
              <Link to={primaryCta} className="cp-action-button cp-btn-lg">
                Get Started
                <ArrowRight size={16} />
              </Link>
              <Link to="/platform" className="cp-btn-secondary cp-btn-lg">
                Explore Platform
              </Link>
            </div>
            <div className="cp-hero-trust">
              <span><CheckCircle2 size={15} /> JWT + Token Versioning</span>
              <span><CheckCircle2 size={15} /> Role-Based Access Control</span>
              <span><CheckCircle2 size={15} /> MongoDB-Backed Audit Trail</span>
            </div>
          </motion.div>

          {/* Dashboard Preview */}
          <motion.div
            className="cp-hero-preview"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
          >
            <div className="cp-preview-window">
              <div className="cp-preview-bar">
                <div className="cp-preview-dots"><i /><i /><i /></div>
                <span>cloudpulse.workspace / overview</span>
                <span className="cp-preview-badge">DEMO TELEMETRY</span>
              </div>
              <div className="cp-preview-kpis">
                <div><small>Health Score</small><strong>94/100</strong></div>
                <div><small>Healthy Services</small><strong className="cp-txt-green">22 / 26</strong></div>
                <div><small>Active Incidents</small><strong className="cp-txt-orange">3</strong></div>
                <div><small>Avg Latency</small><strong className="cp-txt-cyan">176 ms</strong></div>
              </div>
              <div className="cp-preview-chart">
                <div className="cp-preview-chart-head">
                  <span>CPU &amp; Memory Utilization · 24h</span>
                  <span className="cp-status-badge"><i />Operational</span>
                </div>
                <div className="cp-preview-bars" aria-hidden="true">
                  {previewPoints.map((val, idx) => (
                    <div key={idx} className="cp-preview-bar-col">
                      <span style={{ height: `${val}%` }} />
                    </div>
                  ))}
                </div>
              </div>
              <div className="cp-preview-incidents">
                <div><i className="cp-dot-orange" /><span>Elevated order database latency</span><em>Investigating</em></div>
                <div><i className="cp-dot-violet" /><span>Intermittent payment gateway errors</span><em>Monitoring</em></div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Infrastructure & Monitoring Showcase */}
      <section className="cp-public-section">
        <div className="cp-public-container">
          <div className="cp-section-intro">
            <span className="cp-eyebrow">Platform Capabilities</span>
            <h2>Everything your SRE and platform teams need in one console</h2>
            <p>Built to eliminate tool sprawl between resource catalogs, telemetry dashboards, and incident war rooms.</p>
          </div>
          <div className="cp-feature-grid">
            {highlights.map(({ icon: Icon, title, desc }) => (
              <article key={title} className="cp-feature-card">
                <span className="cp-feature-icon"><Icon size={20} /></span>
                <h3>{title}</h3>
                <p>{desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="cp-public-section cp-section-alt">
        <div className="cp-public-container">
          <div className="cp-section-intro">
            <span className="cp-eyebrow">How It Works</span>
            <h2>From raw infrastructure to resolved incidents in three stages</h2>
          </div>
          <div className="cp-steps-grid">
            {steps.map((step) => (
              <article key={step.num} className="cp-step-card">
                <span className="cp-step-num">{step.num}</span>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Incident & Analytics Showcase */}
      <section className="cp-public-section">
        <div className="cp-public-container cp-showcase-split">
          <article className="cp-showcase-card">
            <span className="cp-eyebrow">Incident Management</span>
            <h3>Structured triage with enforced state transitions</h3>
            <p>
              Admins open and assign incidents to active engineers. Assigned engineers investigate, post timeline
              notes, and transition incidents through verified lifecycle states to resolution.
            </p>
            <ul className="cp-check-list">
              <li><CheckCircle2 size={16} /> Severity classification (Critical, High, Medium, Low)</li>
              <li><CheckCircle2 size={16} /> Automated assignee notifications</li>
              <li><CheckCircle2 size={16} /> Immutable timeline &amp; resolution summary</li>
            </ul>
          </article>

          <article className="cp-showcase-card">
            <span className="cp-eyebrow">Analytics &amp; Reporting</span>
            <h3>Quantify reliability and export executive reports</h3>
            <p>
              Aggregate service availability, incident frequency by severity, mean resolution duration, and resource
              utilization over 7d, 30d, 90d, or 365d windows.
            </p>
            <ul className="cp-check-list">
              <li><CheckCircle2 size={16} /> MongoDB aggregation pipelines</li>
              <li><CheckCircle2 size={16} /> Multi-series Recharts visualizations</li>
              <li><CheckCircle2 size={16} /> One-click CSV export for stakeholders</li>
            </ul>
          </article>
        </div>
      </section>

      {/* Security & RBAC */}
      <section className="cp-public-section cp-section-alt">
        <div className="cp-public-container">
          <div className="cp-section-intro">
            <span className="cp-eyebrow">Security &amp; Governance</span>
            <h2>Role-Based Access Control enforced at every API boundary</h2>
            <p>Frontend visibility is backed by strict server-side Express middleware, bcrypt hashing, Helmet, CORS allow-listing, and rate limiting.</p>
          </div>
          <div className="cp-rbac-grid">
            <article className="cp-rbac-card">
              <ShieldCheck size={22} />
              <h3>Admin</h3>
              <p>Full control over infrastructure CRUD, service catalog, incident creation &amp; assignment, analytics, team management, and workspace configuration.</p>
            </article>
            <article className="cp-rbac-card">
              <Cpu size={22} />
              <h3>Engineer</h3>
              <p>Manage assigned incidents, transition lifecycle statuses, add investigation notes, resolve assigned issues, and inspect monitoring telemetry.</p>
            </article>
            <article className="cp-rbac-card">
              <Users size={22} />
              <h3>Viewer</h3>
              <p>Read-only operational visibility across overview health, infrastructure inventory, services, monitoring charts, incidents, and activity logs.</p>
            </article>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="cp-public-section">
        <div className="cp-public-container">
          <div className="cp-final-cta">
            <Lock size={22} />
            <h2>Ready to inspect your cloud operations in CloudPulse?</h2>
            <p>Sign in with a workspace account or explore the seeded local demo roles.</p>
            <div className="cp-hero-ctas">
              <Link to={primaryCta} className="cp-action-button cp-btn-lg">
                Get Started <ArrowRight size={16} />
              </Link>
              <Link to="/contact" className="cp-btn-secondary cp-btn-lg">
                Contact Team
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
