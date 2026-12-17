import { Link } from "react-router-dom";
import { ArrowRight, Boxes, CircleGauge, Database, ServerCog, ShieldCheck, Zap } from "lucide-react";

const stages = [
  {
    icon: ServerCog,
    stage: "Stage 1 · Inventory",
    title: "Infrastructure Discovery & Registration",
    desc: "Model compute nodes, databases, containers, storage, and network assets across Development, Testing, Staging, and Production environments."
  },
  {
    icon: Boxes,
    stage: "Stage 2 · Topology",
    title: "Service Ownership & Dependency Mapping",
    desc: "Link infrastructure to logical services, assign accountable owners, declare upstream dependencies, and record every status change in health history."
  },
  {
    icon: CircleGauge,
    stage: "Stage 3 · Telemetry",
    title: "Provider-Abstracted Monitoring",
    desc: "A clean TelemetryProvider contract powers the Monitoring Center. In demo mode, SimulatedTelemetryProvider generates deterministic, clearly labeled telemetry without faking cloud connectivity."
  },
  {
    icon: Zap,
    stage: "Stage 4 · Response",
    title: "Incident Triage & Lifecycle Enforcement",
    desc: "Admins create and assign incidents to active engineers. Server-side lifecycle rules enforce valid transitions from Open through Investigating, Identified, Monitoring, and Resolved."
  },
  {
    icon: Database,
    stage: "Stage 5 · Intelligence",
    title: "Audit Logs & Reliability Analytics",
    desc: "Every operational mutation writes an ActivityLog entry. MongoDB aggregation pipelines compute availability, MTTR, and utilization trends with CSV export."
  }
];

export default function PlatformPage() {
  return (
    <div className="cp-public-page">
      <section className="cp-public-hero-sm">
        <div className="cp-public-container">
          <span className="cp-eyebrow">Architecture &amp; Workflow</span>
          <h1>From infrastructure state to coordinated incident resolution</h1>
          <p>CloudPulse connects resource inventory, service topology, telemetry streams, and incident workflows in a single data model.</p>
        </div>
      </section>

      <section className="cp-public-section">
        <div className="cp-public-container cp-workflow-list">
          {stages.map(({ icon: Icon, stage, title, desc }) => (
            <article key={stage} className="cp-workflow-row">
              <span className="cp-feature-icon"><Icon size={22} /></span>
              <div>
                <small className="cp-eyebrow">{stage}</small>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="cp-public-section cp-section-alt">
        <div className="cp-public-container cp-final-cta">
          <ShieldCheck size={24} />
          <h2>Honest Data Provenance by Design</h2>
          <p>CloudPulse never disguises simulated telemetry as live AWS, Azure, or GCP data. Every simulated metric carries explicit demo provenance.</p>
          <div className="cp-hero-ctas">
            <Link to="/login" className="cp-action-button cp-btn-lg">
              Launch Workspace <ArrowRight size={16} />
            </Link>
            <Link to="/features" className="cp-btn-secondary cp-btn-lg">
              View All Modules
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
