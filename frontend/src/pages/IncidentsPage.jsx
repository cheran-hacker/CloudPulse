import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AlertTriangle, ArrowRight, Check, Plus, Search, Send } from "lucide-react";
import toast from "react-hot-toast";
import PageHeader from "../components/PageHeader.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Skeleton from "../components/Skeleton.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { listServices } from "../services/serviceService.js";
import {
  addIncidentNote, assignIncident, createIncident, getIncident,
  getIncidentAssignees, listIncidents, resolveIncident, updateIncidentStatus
} from "../services/incidentService.js";

const severities = ["Critical", "High", "Medium", "Low"];
const statuses = ["Open", "Investigating", "Identified", "Monitoring", "Resolved"];
const initialForm = { title: "", description: "", severity: "Medium", service: "" };

function incidentId(id) {
  return typeof id === "object" ? id?._id : id;
}

export default function IncidentsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const isAdmin = user?.role === "Admin";
  const [records, setRecords] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [filters, setFilters] = useState({ search: "", severity: "", status: "" });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [services, setServices] = useState([]);
  const [assignees, setAssignees] = useState([]);
  const [note, setNote] = useState("");
  const [resolution, setResolution] = useState("");

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await listIncidents({
        page, limit: 10,
        ...(filters.search ? { search: filters.search } : {}),
        ...(filters.severity ? { severity: filters.severity } : {}),
        ...(filters.status ? { status: filters.status } : {})
      });
      setRecords(response.data.items);
      setPagination(response.pagination);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load incidents.");
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => { loadRecords(); }, [loadRecords]);

  useEffect(() => {
    const notificationIncident = searchParams.get("incident");
    if (!notificationIncident || loading || !records.some((incident) => incident._id === notificationIncident)) return;
    getIncident(notificationIncident).then(setSelected).catch((requestError) => {
      toast.error(requestError.response?.data?.message || "Unable to open incident details");
    });
    setSearchParams({}, { replace: true });
  }, [loading, records, searchParams, setSearchParams]);

  useEffect(() => {
    if (!isAdmin) return;
    getIncidentAssignees().then(setAssignees).catch((requestError) => {
      toast.error(requestError.response?.data?.message || "Unable to load engineer assignments");
    });
  }, [isAdmin]);

  useEffect(() => {
    if (!formOpen) return;
    listServices({ page: 1, limit: 100 }).then((response) => setServices(response.data.items)).catch(() => {
      toast.error("Unable to load services for incident linking");
    });
  }, [formOpen]);

  async function selectIncident(id) {
    try {
      setSelected(await getIncident(id));
      setNote("");
      setResolution("");
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Unable to open incident details");
    }
  }

  async function refreshSelected() {
    await loadRecords();
    if (selected?._id) setSelected(await getIncident(selected._id));
  }

  async function submitIncident(event) {
    event.preventDefault();
    try {
      const incident = await createIncident({ ...form, service: form.service || undefined });
      toast.success("Incident created");
      setFormOpen(false);
      setForm(initialForm);
      await loadRecords();
      await selectIncident(incident._id);
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Unable to create incident");
    }
  }

  async function changeStatus(status) {
    try {
      await updateIncidentStatus(selected._id, status);
      toast.success(`Incident moved to ${status}`);
      await refreshSelected();
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Unable to update incident status");
    }
  }

  async function changeAssignee(assignedTo) {
    if (!assignedTo) return;
    try {
      await assignIncident(selected._id, assignedTo);
      toast.success("Incident assigned");
      await refreshSelected();
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Unable to assign incident");
    }
  }

  async function submitNote(event) {
    event.preventDefault();
    try {
      await addIncidentNote(selected._id, note);
      setNote("");
      toast.success("Investigation note added");
      await refreshSelected();
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Unable to add investigation note");
    }
  }

  async function submitResolution(event) {
    event.preventDefault();
    try {
      await resolveIncident(selected._id, resolution);
      setResolution("");
      toast.success("Incident resolved");
      await refreshSelected();
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Unable to resolve incident");
    }
  }

  const canManage = isAdmin || (
    user?.role === "Engineer" && incidentId(selected?.assignedTo) === user?.id
  );

  return (
    <>
      <PageHeader
        title="Incidents"
        description="Investigate, coordinate, and resolve operational events"
        breadcrumbs={["Workspace", "Incidents"]}
        action={isAdmin && <button className="cp-action-button" onClick={() => setFormOpen((value) => !value)}><Plus size={16} />Create incident</button>}
      />
      <section className="cp-panel cp-data-panel">
        <form className="cp-filter-bar" onSubmit={(event) => { event.preventDefault(); setPage(1); }}>
          <label className="cp-search-input"><Search size={16} /><input aria-label="Search incidents" placeholder="Search incidents..." value={filters.search} onChange={(event) => { setFilters({ ...filters, search: event.target.value }); setPage(1); }} /></label>
          <select aria-label="Filter by severity" value={filters.severity} onChange={(event) => { setFilters({ ...filters, severity: event.target.value }); setPage(1); }}>
            <option value="">All severities</option>{severities.map((item) => <option key={item}>{item}</option>)}
          </select>
          <select aria-label="Filter by incident status" value={filters.status} onChange={(event) => { setFilters({ ...filters, status: event.target.value }); setPage(1); }}>
            <option value="">All statuses</option>{statuses.map((item) => <option key={item}>{item}</option>)}
          </select>
          <span className="cp-record-count">{pagination.total} incidents</span>
        </form>

        {formOpen && isAdmin && <form className="cp-editor-form" onSubmit={submitIncident}>
          <div className="cp-editor-heading"><strong>Open incident</strong><button className="cp-text-button" type="button" onClick={() => setFormOpen(false)}>Cancel</button></div>
          <div className="cp-form-grid">
            <label>Incident title<input required minLength="3" maxLength="200" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label>
            <label>Severity<select value={form.severity} onChange={(event) => setForm({ ...form, severity: event.target.value })}>{severities.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Related service<select value={form.service} onChange={(event) => setForm({ ...form, service: event.target.value })}><option value="">No linked service</option>{services.map((service) => <option value={service._id} key={service._id}>{service.name}</option>)}</select></label>
            <label className="cp-wide-field">Description<textarea maxLength="5000" rows="2" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
          </div>
          <div className="cp-editor-actions"><button className="cp-action-button" type="submit">Create incident</button></div>
        </form>}

        {loading ? <div className="cp-table-loading"><Skeleton rows={5} /></div> : error ? (
          <div className="cp-error-state" role="alert"><p>{error}</p><button className="cp-text-button" onClick={loadRecords}>Retry</button></div>
        ) : records.length === 0 ? <EmptyState title="No incidents found" description="No incident matches the current filters." /> : (
          <div className="cp-table-wrap"><table className="cp-data-table">
            <thead><tr><th>Incident</th><th>Severity</th><th>Service</th><th>Assigned to</th><th>Status</th><th>Opened</th></tr></thead>
            <tbody>{records.map((incident) => <tr key={incident._id} className={selected?._id === incident._id ? "selected" : ""}>
              <td><button className="cp-record-link" onClick={() => selectIncident(incident._id)}><span className="cp-record-icon"><AlertTriangle size={15} /></span><span><strong>{incident.title}</strong><small>{incident._id.slice(-8)}</small></span></button></td>
              <td><StatusBadge status={incident.severity} /></td>
              <td>{incident.service?.name || "Unlinked"}</td>
              <td>{incident.assignedTo?.name || "Unassigned"}</td>
              <td><StatusBadge status={incident.status} /></td>
              <td>{new Date(incident.createdAt).toLocaleString()}</td>
            </tr>)}</tbody>
          </table></div>
        )}
        {!loading && pagination.pages > 1 && <div className="cp-pagination"><span>Page {pagination.page} of {pagination.pages}</span><div><button disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>Previous</button><button disabled={page >= pagination.pages} onClick={() => setPage((value) => value + 1)}>Next</button></div></div>}
      </section>

      {selected && <section className="cp-panel cp-incident-detail">
        <div className="cp-detail-heading"><div><span>Incident details</span><h2>{selected.title}</h2></div><div><StatusBadge status={selected.severity} /><StatusBadge status={selected.status} /></div></div>
        <p className="cp-incident-description">{selected.description || "No description provided."}</p>
        <div className="cp-incident-meta">
          <div>Service<strong>{selected.service?.name || "Unlinked"}</strong></div>
          <div>Opened by<strong>{selected.createdBy?.name || "Unknown"}</strong></div>
          <div>Assigned to<strong>{selected.assignedTo?.name || "Unassigned"}</strong></div>
          <div>Opened<strong>{new Date(selected.createdAt).toLocaleString()}</strong></div>
        </div>
        {isAdmin && selected.status !== "Resolved" && <div className="cp-incident-controls">
          <label>Assign engineer<select value={incidentId(selected.assignedTo) || ""} onChange={(event) => changeAssignee(event.target.value)}><option value="" disabled>Select engineer</option>{assignees.map((engineer) => <option key={engineer._id} value={engineer._id}>{engineer.name} · {engineer.email}</option>)}</select></label>
        </div>}
        <div className="cp-timeline-heading"><h3>Incident timeline</h3><span>{selected.timeline?.length || 0} events</span></div>
        <div className="cp-timeline">{[...(selected.timeline || [])].reverse().map((entry) => <div className={`cp-timeline-entry cp-timeline-${entry.type}`} key={entry._id}>
          <span className="cp-timeline-marker">{entry.type === "resolution" ? <Check size={12} /> : <ArrowRight size={12} />}</span>
          <div><p>{entry.message}</p><small>{entry.actor?.name || "System"} · {new Date(entry.createdAt).toLocaleString()}</small></div>
        </div>)}</div>
        {canManage && selected.status !== "Resolved" && <div className="cp-incident-workflow">
          <label>Move incident<select value="" onChange={(event) => event.target.value && changeStatus(event.target.value)}><option value="">Choose next status</option>{(selected.allowedTransitions || []).map((status) => <option key={status}>{status}</option>)}</select></label>
          <form onSubmit={submitNote}><label>Add investigation note<textarea required minLength="2" maxLength="2000" rows="2" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Share findings or next steps..." /></label><button className="cp-action-button" type="submit"><Send size={14} />Add note</button></form>
          <form onSubmit={submitResolution}><label>Resolution details<textarea required minLength="5" maxLength="5000" rows="2" value={resolution} onChange={(event) => setResolution(event.target.value)} placeholder="Describe the verified resolution..." /></label><button className="cp-resolve-button" type="submit"><Check size={14} />Resolve incident</button></form>
        </div>}
      </section>}
    </>
  );
}
