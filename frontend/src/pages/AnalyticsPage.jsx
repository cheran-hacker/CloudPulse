import { useEffect, useState } from "react";
import { Activity, AlertTriangle, Download, ShieldCheck, Timer } from "lucide-react";
import {
  Bar, BarChart, CartesianGrid, Cell, ComposedChart, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts";
import toast from "react-hot-toast";
import PageHeader from "../components/PageHeader.jsx";
import Skeleton from "../components/Skeleton.jsx";
import { exportAnalytics, getAnalyticsSummary } from "../services/analyticsService.js";

const ranges = ["7d", "30d", "90d", "365d"];
const colors = { critical: "#eb6a73", high: "#dba954", medium: "#8d78f5", low: "#4c86ff" };
const chartTooltip = { background: "var(--cp-bg-elevated)", border: "1px solid var(--cp-border)", borderRadius: 8, color: "var(--cp-text)", fontSize: 11 };

export default function AnalyticsPage() {
  const [range, setRange] = useState("30d");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    getAnalyticsSummary(range).then((result) => {
      if (active) setReport(result);
    }).catch((requestError) => {
      if (active) setError(requestError.response?.data?.message || "Unable to load analytics.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [range, reloadKey]);

  async function handleExport() {
    setExporting(true);
    try {
      const csv = await exportAnalytics(range);
      const url = URL.createObjectURL(csv);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `cloudpulse-analytics-${range}.csv`;
      anchor.click();
      URL.revokeObjectURL(url);
      toast.success("Analytics CSV exported");
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Unable to export analytics");
    } finally {
      setExporting(false);
    }
  }

  const utilizationRows = report?.resourceUtilization.reduce((rows, item) => {
    const row = rows.find((entry) => entry.day === item.day) || { day: item.day };
    row[item.metric] = item.average;
    if (!rows.includes(row)) rows.push(row);
    return rows;
  }, []) || [];
  const serviceHealthRows = report?.serviceHealthHistory?.reduce((rows, item) => {
    const row = rows.find((entry) => entry.day === item.day) || { day: item.day };
    row[item.status.toLowerCase()] = item.count;
    if (!rows.includes(row)) rows.push(row);
    return rows;
  }, []) || [];

  return (
    <>
      <PageHeader
        title="Analytics & Reports"
        description="Reliability, incident response, and resource utilization trends"
        breadcrumbs={["Workspace", "Analytics"]}
        action={<button className="cp-action-button" disabled={exporting || loading || !report} onClick={handleExport}><Download size={15} />{exporting ? "Exporting..." : "Export CSV"}</button>}
      />
      <div className="cp-analytics-toolbar">
        <div className="cp-demo-label"><span />APPLICATION DATA — telemetry includes simulated demo measurements; no provider connected</div>
        <div className="cp-range-picker" aria-label="Analytics date range">{ranges.map((item) => <button key={item} className={range === item ? "active" : ""} onClick={() => setRange(item)}>{item}</button>)}</div>
      </div>
      {loading ? <div className="cp-monitor-loading"><Skeleton rows={5} /></div> : error ? (
        <div className="cp-panel cp-error-state" role="alert"><p>{error}</p><button className="cp-text-button" onClick={() => setReloadKey((k) => k + 1)}>Retry</button></div>
      ) : report && <>
        <section className="cp-analytics-kpis">
          <article className="cp-metric-card"><span className="cp-metric-icon green"><ShieldCheck size={18} /></span><div><p>Service availability</p><strong>{report.availability.percent == null ? "—" : `${report.availability.percent}%`}</strong><small>{report.availability.operationalServices} operational of {report.availability.totalServices}</small></div></article>
          <article className="cp-metric-card"><span className="cp-metric-icon blue"><Activity size={18} /></span><div><p>Incidents opened</p><strong>{report.incidents.total}</strong><small>Selected reporting range</small></div></article>
          <article className="cp-metric-card"><span className="cp-metric-icon orange"><AlertTriangle size={18} /></span><div><p>Average uptime</p><strong>{report.availability.averageUptimePercent == null ? "—" : `${report.availability.averageUptimePercent}%`}</strong><small>From recorded uptime telemetry</small></div></article>
          <article className="cp-metric-card"><span className="cp-metric-icon violet"><Timer size={18} /></span><div><p>Resolved incidents</p><strong>{report.incidents.resolutionTimes.reduce((sum, item) => sum + item.count, 0)}</strong><small>With resolution timestamps</small></div></article>
        </section>
        <section className="cp-analytics-grid">
          <article className="cp-panel cp-chart-panel cp-analytics-wide">
            <div className="cp-panel-header"><div><span>Resource utilization</span><strong>Average daily CPU, memory, and disk usage</strong></div></div>
            <div className="cp-chart-area">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={utilizationRows} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
                  <CartesianGrid stroke="var(--cp-border)" strokeDasharray="3 5" vertical={false} />
                  <XAxis dataKey="day" tickFormatter={(value) => new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric" })} tick={{ fill: "var(--cp-muted)", fontSize: 9 }} axisLine={false} tickLine={false} minTickGap={22} />
                  <YAxis domain={[0, 100]} tick={{ fill: "var(--cp-muted)", fontSize: 9 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={chartTooltip} />
                  <Line type="monotone" dataKey="cpu" name="CPU %" stroke="#4c86ff" dot={false} />
                  <Line type="monotone" dataKey="memory" name="Memory %" stroke="#8d78f5" dot={false} />
                  <Line type="monotone" dataKey="disk" name="Disk %" stroke="#40c4d9" dot={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </article>
          <article className="cp-panel cp-chart-panel">
            <div className="cp-panel-header"><div><span>Incident frequency</span><strong>By severity · {range}</strong></div></div>
            <div className="cp-analytics-severity">
              <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={report.incidents.bySeverity} dataKey="count" nameKey="severity" innerRadius={45} outerRadius={68} paddingAngle={4} stroke="none">
                {report.incidents.bySeverity.map((item) => <Cell key={item.severity} fill={colors[item.severity.toLowerCase()]} />)}
              </Pie><Tooltip contentStyle={chartTooltip} /></PieChart></ResponsiveContainer>
            </div>
            <div className="cp-legend-list">{report.incidents.bySeverity.map((item) => <div key={item.severity}><i className={`cp-legend-dot ${item.severity.toLowerCase()}`} /><span>{item.severity}</span><strong>{item.count}</strong></div>)}</div>
          </article>
          <article className="cp-panel cp-chart-panel cp-analytics-wide">
            <div className="cp-panel-header"><div><span>Incident resolution time</span><strong>Average duration by severity</strong></div></div>
            <div className="cp-chart-area cp-chart-short">
              <ResponsiveContainer width="100%" height="100%"><BarChart data={report.incidents.resolutionTimes} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
                <CartesianGrid stroke="var(--cp-border)" strokeDasharray="3 5" vertical={false} />
                <XAxis dataKey="severity" tick={{ fill: "var(--cp-muted)", fontSize: 9 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "var(--cp-muted)", fontSize: 9 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={chartTooltip} />
                <Bar dataKey="averageMinutes" name="Average minutes" fill="#8d78f5" radius={[4, 4, 0, 0]} />
              </BarChart></ResponsiveContainer>
            </div>
          </article>
          <article className="cp-panel cp-chart-panel cp-analytics-wide">
            <div className="cp-panel-header"><div><span>Service health history</span><strong>Recorded status changes by day</strong></div></div>
            <div className="cp-chart-area cp-chart-short">
              <ResponsiveContainer width="100%" height="100%"><ComposedChart data={serviceHealthRows} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
                <CartesianGrid stroke="var(--cp-border)" strokeDasharray="3 5" vertical={false} />
                <XAxis dataKey="day" tickFormatter={(value) => new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric" })} tick={{ fill: "var(--cp-muted)", fontSize: 9 }} axisLine={false} tickLine={false} minTickGap={22} />
                <YAxis allowDecimals={false} tick={{ fill: "var(--cp-muted)", fontSize: 9 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={chartTooltip} />
                <Line type="monotone" dataKey="operational" name="Operational changes" stroke="#45b78b" dot={false} />
                <Line type="monotone" dataKey="degraded" name="Degraded changes" stroke="#dba954" dot={false} />
                <Line type="monotone" dataKey="critical" name="Critical changes" stroke="#eb6a73" dot={false} />
              </ComposedChart></ResponsiveContainer>
            </div>
          </article>
          <article className="cp-panel cp-chart-panel cp-analytics-wide">
            <div className="cp-panel-header"><div><span>Performance trend</span><strong>Daily average response time</strong></div></div>
            <div className="cp-chart-area cp-chart-short">
              <ResponsiveContainer width="100%" height="100%"><LineChart data={report.responseTime} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
                <CartesianGrid stroke="var(--cp-border)" strokeDasharray="3 5" vertical={false} />
                <XAxis dataKey="day" tickFormatter={(value) => new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric" })} tick={{ fill: "var(--cp-muted)", fontSize: 9 }} axisLine={false} tickLine={false} minTickGap={22} />
                <YAxis tick={{ fill: "var(--cp-muted)", fontSize: 9 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={chartTooltip} />
                <Line type="monotone" dataKey="averageMs" name="Response time (ms)" stroke="#40c4d9" dot={false} />
              </LineChart></ResponsiveContainer>
            </div>
          </article>
        </section>
      </>}
    </>
  );
}
