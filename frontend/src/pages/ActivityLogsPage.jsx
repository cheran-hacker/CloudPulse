import { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Skeleton from "../components/Skeleton.jsx";
import { listActivity, listActivityActors } from "../services/activityService.js";

const actions = [
  ["", "All activity types"],
  ["login", "User login"],
  ["resource.created", "Resource created"],
  ["resource.updated", "Resource updated"],
  ["resource.deleted", "Resource deleted"],
  ["service.created", "Service created"],
  ["service.updated", "Service updated"],
  ["service.deleted", "Service deleted"],
  ["incident.created", "Incident created"],
  ["incident.assigned", "Incident assigned"],
  ["incident.updated", "Incident updated"],
  ["incident.note", "Incident note"],
  ["incident.resolved", "Incident resolved"],
  ["team.updated", "Team updated"],
  ["settings.updated", "Settings updated"]
];

export default function ActivityLogsPage() {
  const [records, setRecords] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [filters, setFilters] = useState({ search: "", action: "", actor: "", from: "", to: "" });
  const [actors, setActors] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadActivity = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = {
        page, limit: 15,
        ...(filters.search ? { search: filters.search } : {}),
        ...(filters.action ? { action: filters.action } : {}),
        ...(filters.actor ? { actor: filters.actor } : {}),
        ...(filters.from ? { from: new Date(filters.from).toISOString() } : {}),
        ...(filters.to ? { to: new Date(filters.to).toISOString() } : {})
      };
      const response = await listActivity(params);
      setRecords(response.data.items);
      setPagination(response.pagination);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load activity records.");
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => { loadActivity(); }, [loadActivity]);
  useEffect(() => {
    listActivityActors().then(setActors).catch((requestError) => {
      setError(requestError.response?.data?.message || "Unable to load activity users.");
    });
  }, []);

  return (
    <>
      <PageHeader title="Activity Logs" description="Audit real account and operational changes across the workspace" breadcrumbs={["Workspace", "Activity Logs"]} />
      <section className="cp-panel cp-data-panel">
        <form className="cp-filter-bar cp-activity-filters" onSubmit={(event) => { event.preventDefault(); setPage(1); }}>
          <label className="cp-search-input"><Search size={16} /><input aria-label="Search activity" placeholder="Search activity..." value={filters.search} onChange={(event) => { setFilters({ ...filters, search: event.target.value }); setPage(1); }} /></label>
          <select aria-label="Filter activity type" value={filters.action} onChange={(event) => { setFilters({ ...filters, action: event.target.value }); setPage(1); }}>{actions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
          <select aria-label="Filter activity user" value={filters.actor} onChange={(event) => { setFilters({ ...filters, actor: event.target.value }); setPage(1); }}><option value="">All users</option>{actors.map((actor) => <option key={actor._id} value={actor._id}>{actor.name}</option>)}</select>
          <label className="cp-date-filter">From<input aria-label="Activity from date" type="datetime-local" value={filters.from} onChange={(event) => { setFilters({ ...filters, from: event.target.value }); setPage(1); }} /></label>
          <label className="cp-date-filter">To<input aria-label="Activity to date" type="datetime-local" value={filters.to} onChange={(event) => { setFilters({ ...filters, to: event.target.value }); setPage(1); }} /></label>
          <span className="cp-record-count">{pagination.total} events</span>
        </form>
        {loading ? <div className="cp-table-loading"><Skeleton rows={5} /></div> : error ? (
          <div className="cp-error-state" role="alert"><p>{error}</p><button className="cp-text-button" onClick={loadActivity}>Retry</button></div>
        ) : records.length === 0 ? (
          <EmptyState title="No activity recorded" description="Actions such as login, resource changes, service updates, and incident workflow changes are recorded here." />
        ) : (
          <div className="cp-table-wrap"><table className="cp-data-table">
            <thead><tr><th>Activity</th><th>Type</th><th>User</th><th>Target</th><th>Time</th></tr></thead>
            <tbody>{records.map((entry) => <tr key={entry._id}>
              <td><strong className="cp-activity-summary">{entry.summary}</strong></td>
              <td><span className="cp-action-chip">{entry.action}</span></td>
              <td>{entry.actor?.name || "System"}<small className="cp-cell-secondary">{entry.actor?.email || "Automated event"}</small></td>
              <td>{entry.targetType}{entry.targetId && <small className="cp-cell-secondary">{String(entry.targetId).slice(-8)}</small>}</td>
              <td>{new Date(entry.createdAt).toLocaleString()}</td>
            </tr>)}</tbody>
          </table></div>
        )}
        {!loading && pagination.pages > 1 && <div className="cp-pagination"><span>Page {pagination.page} of {pagination.pages}</span><div><button disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>Previous</button><button disabled={page >= pagination.pages} onClick={() => setPage((value) => value + 1)}>Next</button></div></div>}
      </section>
    </>
  );
}
