import { useEffect, useState } from "react";
import { Activity, Cpu, Database, Gauge, Network, Timer } from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, Line, LineChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis
} from "recharts";
import PageHeader from "../components/PageHeader.jsx";
import Skeleton from "../components/Skeleton.jsx";
import { getTelemetry } from "../services/monitoringService.js";

const ranges = ["1h", "6h", "24h", "7d", "30d"];
const labels = { "1h": "1 hour", "6h": "6 hours", "24h": "24 hours", "7d": "7 days", "30d": "30 days" };
const fmtTime = (value, range) => new Date(value).toLocaleString(undefined, range.endsWith("d")
  ? { month: "short", day: "numeric" }
  : { hour: "numeric", minute: "2-digit" });
const tooltipStyle = { background: "var(--cp-bg-elevated)", border: "1px solid var(--cp-border)", borderRadius: 8, color: "var(--cp-text)", fontSize: 11 };

function MetricChart({ title, description, data, series, color, area = false, range, unit }) {
  const Chart = area ? AreaChart : LineChart;
  return (
    <article className="cp-panel cp-chart-panel cp-monitor-chart">
      <div className="cp-panel-header"><div><span>{title}</span><strong>{description}</strong></div><small>{unit}</small></div>
      <div className="cp-chart-area">
        <ResponsiveContainer width="100%" height="100%">
          <Chart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
            {area && <defs><linearGradient id={`fill-${series}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity={.26} /><stop offset="95%" stopColor={color} stopOpacity={0} /></linearGradient></defs>}
            <CartesianGrid stroke="var(--cp-border)" strokeDasharray="3 5" vertical={false} />
            <XAxis dataKey="timestamp" tickFormatter={(value) => fmtTime(value, range)} tick={{ fill: "var(--cp-muted)", fontSize: 9 }} axisLine={false} tickLine={false} minTickGap={24} />
            <YAxis tick={{ fill: "var(--cp-muted)", fontSize: 9 }} axisLine={false} tickLine={false} />
            <Tooltip labelFormatter={(value) => new Date(value).toLocaleString()} contentStyle={tooltipStyle} />
            {area
              ? <Area type="monotone" dataKey={series} name={`${title} ${unit}`} stroke={color} fill={`url(#fill-${series})`} strokeWidth={2} />
              : <Line type="monotone" dataKey={series} name={`${title} ${unit}`} stroke={color} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />}
          </Chart>
        </ResponsiveContainer>
      </div>
    </article>
  );
}

export default function MonitoringPage() {
  const [range, setRange] = useState("24h");
  const [telemetry, setTelemetry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    getTelemetry(range).then((data) => {
      if (active) setTelemetry(data);
    }).catch((requestError) => {
      if (active) setError(requestError.response?.data?.message || "Unable to load monitoring data.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [range, reloadKey]);

  const latest = telemetry?.points.at(-1);
  const summary = latest ? [
    { label: "CPU", value: `${latest.cpu}%`, icon: Cpu, tone: "blue" },
    { label: "Memory", value: `${latest.memory}%`, icon: Database, tone: "violet" },
    { label: "Disk", value: `${latest.disk}%`, icon: Gauge, tone: "cyan" },
    { label: "Response time", value: `${latest.responseTime} ms`, icon: Timer, tone: "green" },
    { label: "Error rate", value: `${latest.errorRate}%`, icon: Activity, tone: "orange" },
    { label: "Network in", value: `${latest.networkIn} Mbps`, icon: Network, tone: "blue" }
  ] : [];

  return (
    <>
      <PageHeader title="Monitoring" description="Explore simulated telemetry over selectable time ranges" breadcrumbs={["Workspace", "Monitoring"]} />
      <div className="cp-monitor-toolbar">
        <div className="cp-demo-label"><span />SIMULATED DATA — not connected to AWS, Azure, or Google Cloud</div>
        <div className="cp-range-picker" aria-label="Telemetry time range">{ranges.map((item) => <button key={item} className={range === item ? "active" : ""} onClick={() => setRange(item)}>{item}</button>)}</div>
      </div>
      {loading ? <div className="cp-monitor-loading"><Skeleton rows={5} /></div> : error ? (
        <div className="cp-panel cp-error-state" role="alert"><p>{error}</p><button className="cp-text-button" onClick={() => setReloadKey((k) => k + 1)}>Retry</button></div>
      ) : telemetry && <>
        <section className="cp-monitor-summary">
          {summary.map(({ label, value, icon: Icon, tone }) => <article key={label} className="cp-metric-card"><span className={`cp-metric-icon ${tone}`}><Icon size={18} /></span><div><p>{label}</p><strong>{value}</strong><small>Current simulated sample</small></div></article>)}
        </section>
        <div className="cp-monitor-source">Source: {telemetry.source} · Showing {telemetry.rangeLabel.toLowerCase()} · Updated {new Date(telemetry.generatedAt).toLocaleTimeString()}</div>
        <section className="cp-monitor-grid">
          <MetricChart title="CPU utilization" description={`Host compute · ${labels[range]}`} data={telemetry.points} series="cpu" color="#4c86ff" area range={range} unit="%" />
          <MetricChart title="Memory utilization" description={`Allocated memory · ${labels[range]}`} data={telemetry.points} series="memory" color="#8d78f5" area range={range} unit="%" />
          <MetricChart title="Network activity" description="Inbound traffic" data={telemetry.points} series="networkIn" color="#40c4d9" range={range} unit="Mbps" />
          <MetricChart title="Response time" description={`Service latency · ${labels[range]}`} data={telemetry.points} series="responseTime" color="#45b78b" range={range} unit="ms" />
          <MetricChart title="Error rate" description="Simulated request errors" data={telemetry.points} series="errorRate" color="#eb6a73" range={range} unit="%" />
          <MetricChart title="Availability" description="Simulated uptime" data={telemetry.points} series="uptime" color="#dba954" range={range} unit="%" />
        </section>
      </>}
    </>
  );
}
