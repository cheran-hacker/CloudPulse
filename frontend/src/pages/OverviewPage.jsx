import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity, AlertTriangle, ArrowDownRight, ArrowUpRight, Cpu, Database, Server, Zap
} from "lucide-react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts";
import PageHeader from "../components/PageHeader.jsx";
import Skeleton from "../components/Skeleton.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { getMonitoringOverview } from "../services/monitoringService.js";
import { listActivity } from "../services/activityService.js";

const colors = { blue: "#4c86ff", cyan: "#40c4d9", green: "#45b78b", orange: "#dba954", red: "#eb6a73", violet: "#8d78f5" };

function formatTick(value) {
  return new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function OverviewPage() {
  const [overview, setOverview] = useState(null);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadOverview() {
    setLoading(true);
    setError("");
    try {
      const [overviewData, activityData] = await Promise.all([
        getMonitoringOverview("24h"),
        listActivity({ page: 1, limit: 5 })
      ]);
      setOverview(overviewData);
      setActivity(activityData.data.items);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load platform overview.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadOverview(); }, []);

  const metrics = overview?.metrics;
  const cards = metrics ? [
    { label: "Infrastructure resources", value: metrics.totalResources, note: "Demo inventory", icon: Server, tone: "blue" },
    { label: "Healthy services", value: metrics.healthyServices, note: "Operational", icon: Activity, tone: "green" },
    { label: "Degraded services", value: metrics.degradedServices, note: `${metrics.criticalServices} critical`, icon: AlertTriangle, tone: "orange" },
    { label: "Active incidents", value: metrics.activeIncidents, note: "Across demo services", icon: Zap, tone: "red" },
    { label: "Average response", value: `${metrics.averageResponseTime} ms`, note: "Latest sample", icon: ArrowDownRight, tone: "violet" },
    { label: "Uptime", value: `${metrics.uptimePercentage}%`, note: "Simulated availability", icon: ArrowUpRight, tone: "cyan" }
  ] : [];

  return (
    <>
      <PageHeader title="Overview" description="Platform health and operational status" breadcrumbs={["Workspace", "Overview"]} />
      <div className="cp-demo-label"><span />DEMO DATA — deterministic simulated telemetry, no cloud provider connected</div>
      {loading ? <div className="cp-overview-loading"><Skeleton rows={7} /></div> : error ? (
        <div className="cp-panel cp-error-state" role="alert"><p>{error}</p><button className="cp-text-button" onClick={loadOverview}>Retry</button></div>
      ) : overview && <>
        <section className="cp-metric-grid cp-metric-grid-six">
          {cards.map(({ label, value, note, icon: Icon, tone }, index) => (
            <motion.article
              className="cp-metric-card"
              key={label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: index * 0.04 }}
            >
              <div className={`cp-metric-icon ${tone}`}><Icon size={18} /></div>
              <div><p>{label}</p><strong>{value}</strong><small>{note}</small></div>
            </motion.article>
          ))}
        </section>
        <section className="cp-dashboard-grid cp-overview-charts">
          <article className="cp-panel cp-chart-panel cp-wide-panel">
            <div className="cp-panel-header"><div><span>Infrastructure health</span><strong>Resource utilization · last 24 hours</strong></div><StatusBadge status={overview.health.status} /></div>
            <div className="cp-chart-area">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={overview.telemetry.points} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
                  <defs><linearGradient id="cpuFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={colors.blue} stopOpacity={.3} /><stop offset="95%" stopColor={colors.blue} stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid stroke="var(--cp-border)" strokeDasharray="3 5" vertical={false} />
                  <XAxis dataKey="timestamp" tickFormatter={(value) => new Date(value).toLocaleTimeString(undefined, { hour: "numeric" })} tick={{ fill: "var(--cp-muted)", fontSize: 10 }} axisLine={false} tickLine={false} minTickGap={30} />
                  <YAxis domain={[0, 100]} tick={{ fill: "var(--cp-muted)", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip labelFormatter={(value) => new Date(value).toLocaleString()} contentStyle={{ background: "var(--cp-bg-elevated)", border: "1px solid var(--cp-border)", borderRadius: 8, color: "var(--cp-text)", fontSize: 11 }} />
                  <Area type="monotone" dataKey="cpu" name="CPU %" stroke={colors.blue} fill="url(#cpuFill)" strokeWidth={2} />
                  <Area type="monotone" dataKey="memory" name="Memory %" stroke={colors.cyan} fill="transparent" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </article>
          <article className="cp-panel cp-chart-panel">
            <div className="cp-panel-header"><div><span>Service distribution</span><strong>Health by service</strong></div></div>
            <div className="cp-donut-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart><Pie data={overview.serviceDistribution} dataKey="value" nameKey="name" innerRadius={55} outerRadius={78} paddingAngle={4} stroke="none">
                  {overview.serviceDistribution.map((item) => <Cell key={item.name} fill={item.name === "Operational" ? colors.green : item.name === "Degraded" ? colors.orange : colors.red} />)}
                </Pie><Tooltip contentStyle={{ background: "var(--cp-bg-elevated)", border: "1px solid var(--cp-border)", borderRadius: 8, color: "var(--cp-text)", fontSize: 11 }} /></PieChart>
              </ResponsiveContainer>
              <div className="cp-donut-total"><strong>{overview.serviceDistribution.reduce((total, item) => total + item.value, 0)}</strong><span>services</span></div>
            </div>
            <div className="cp-legend-list">{overview.serviceDistribution.map((item) => <div key={item.name}><i className={`cp-legend-dot ${item.name.toLowerCase()}`} /><span>{item.name}</span><strong>{item.value}</strong></div>)}</div>
          </article>
          <article className="cp-panel cp-chart-panel cp-wide-panel">
            <div className="cp-panel-header"><div><span>Incident trend</span><strong>Opened and resolved · last 14 days</strong></div></div>
            <div className="cp-chart-area cp-chart-short">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={overview.incidentTrend} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
                  <CartesianGrid stroke="var(--cp-border)" strokeDasharray="3 5" vertical={false} />
                  <XAxis dataKey="day" tickFormatter={formatTick} tick={{ fill: "var(--cp-muted)", fontSize: 9 }} axisLine={false} tickLine={false} minTickGap={20} />
                  <YAxis allowDecimals={false} tick={{ fill: "var(--cp-muted)", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip labelFormatter={formatTick} contentStyle={{ background: "var(--cp-bg-elevated)", border: "1px solid var(--cp-border)", borderRadius: 8, color: "var(--cp-text)", fontSize: 11 }} />
                  <Bar dataKey="opened" name="Opened" fill={colors.orange} radius={[3, 3, 0, 0]} />
                  <Bar dataKey="resolved" name="Resolved" fill={colors.blue} radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </article>
          <article className="cp-panel cp-chart-panel">
            <div className="cp-panel-header"><div><span>Recent incidents</span><strong>Demo incident queue</strong></div></div>
            <div className="cp-incident-list">
              {overview.recentIncidents.map((incident) => <div className="cp-incident-row" key={incident.title}>
                <span className={`cp-incident-indicator ${incident.severity.toLowerCase()}`} />
                <div><strong>{incident.title}</strong><small>{incident.service} · {incident.age}</small></div>
                <StatusBadge status={incident.status} />
              </div>)}
            </div>
          </article>
          <article className="cp-panel cp-chart-panel">
            <div className="cp-panel-header"><div><span>Recent activity</span><strong>Latest workspace actions</strong></div></div>
            <div className="cp-activity-feed">
              {activity.length === 0 ? <p>No recorded actions yet.</p> : activity.map((entry) => <div key={entry._id}>
                <span className="cp-activity-marker"><Activity size={12} /></span>
                <div><strong>{entry.summary}</strong><small>{entry.actor?.name || "System"} · {new Date(entry.createdAt).toLocaleString()}</small></div>
              </div>)}
            </div>
          </article>
        </section>
        <section className="cp-utilization-summary">
          <div><Cpu size={15} /><span>CPU</span><strong>{metrics.cpuUtilization}%</strong></div>
          <div><Database size={15} /><span>Memory</span><strong>{metrics.memoryUtilization}%</strong></div>
          <div><Server size={15} /><span>Network</span><strong>{metrics.networkActivity.toFixed(0)} Mbps</strong></div>
          <div><Activity size={15} /><span>Health score</span><strong>{overview.health.score}/100</strong></div>
        </section>
      </>}
    </>
  );
}
