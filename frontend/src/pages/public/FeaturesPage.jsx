import { Link } from "react-router-dom";
import {
  Activity, ArrowRight, BarChart3, Bell, Boxes, ClipboardList,
  LayoutDashboard, ServerCog, Settings, Users
} from "lucide-react";

const modules = [
  {
    icon: LayoutDashboard,
    name: "Overview Dashboard",
    route: "/overview",
    summary: "Executive health score, 6 real-time-style KPI cards, 24h utilization area chart, service distribution donut, 14-day incident trend, and live workspace activity feed."
  },
  {
    icon: ServerCog,
    name: "Infrastructure Inventory",
    route: "/infrastructure",
    summary: "Register VMs, containers, databases, storage, and network resources with environment/status filters, search, pagination, utilization metrics, and Admin CRUD."
  },
  {
    icon: Boxes,
    name: "Service Catalog & Dependencies",
    route: "/services",
    summary: "Map service ownership, multi-environment coverage, upstream dependencies, and automated health history tracking on every status transition."
  },
  {
    icon: Activity,
    name: "Monitoring Center",
    route: "/monitoring",
    summary: "Selectable 1h, 6h, 24h, 7d, and 30d telemetry windows covering CPU, memory, disk, inbound/outbound network, response time, error rate, and availability."
  },
  {
    icon: Bell,
    name: "Incident Management",
    route: "/incidents",
    summary: "Full incident lifecycle with severity classification, engineer assignment, automated assignee notifications, enforced state transitions, investigation notes, and resolution."
  },
  {
    icon: ClipboardList,
    name: "Audit Activity Logs",
    route: "/activity",
    summary: "Filterable audit trail by action type, actor, date range, and text search across logins, resource updates, service edits, incident actions, and settings."
  },
  {
    icon: BarChart3,
    name: "Analytics & CSV Export",
    route: "/analytics",
    summary: "Admin-only MongoDB aggregations for service availability, incident frequency by severity, mean resolution time, resource utilization, and CSV report export."
  },
  {
    icon: Users,
    name: "Team & RBAC Management",
    route: "/team",
    summary: "Create workspace accounts, assign Admin, Engineer, or Viewer roles, manage account statuses, and organize engineering teams."
  },
  {
    icon: Settings,
    name: "Account & Workspace Settings",
    route: "/settings",
    summary: "Personal profile management, dark/light theme & notification preferences, password rotation with token-version revocation, and Admin alert thresholds."
  }
];

export default function FeaturesPage() {
  return (
    <div className="cp-public-page">
      <section className="cp-public-hero-sm">
        <div className="cp-public-container">
          <span className="cp-eyebrow">Platform Modules</span>
          <h1>Every capability in the CloudPulse workspace</h1>
          <p>Nine integrated modules built on a unified MERN architecture with strict server-side validation and role enforcement.</p>
        </div>
      </section>

      <section className="cp-public-section">
        <div className="cp-public-container cp-modules-grid">
          {modules.map(({ icon: Icon, name, route, summary }) => (
            <article key={name} className="cp-feature-card">
              <div className="cp-module-card-head">
                <span className="cp-feature-icon"><Icon size={20} /></span>
                <code>{route}</code>
              </div>
              <h3>{name}</h3>
              <p>{summary}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="cp-public-section cp-section-alt">
        <div className="cp-public-container cp-final-cta">
          <h2>Explore all modules in the live workspace</h2>
          <p>Sign in to test Admin, Engineer, and Viewer workflows end-to-end.</p>
          <Link to="/login" className="cp-action-button cp-btn-lg">
            Sign in to Workspace <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}
