export default function StatusBadge({ status, tone }) {
  const normalized = tone || status?.toLowerCase().replaceAll(" ", "-") || "unknown";
  return <span className={`cp-status-badge cp-status-${normalized}`}><i />{status}</span>;
}
