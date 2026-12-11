import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Search, Server, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext.jsx";
import EmptyState from "../components/EmptyState.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Skeleton from "../components/Skeleton.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { createInfrastructure, deleteInfrastructure, listInfrastructure, updateInfrastructure } from "../services/infrastructureService.js";

const initialForm = {
  name: "", resourceId: "", category: "Virtual machine", environment: "Development",
  provider: "Simulated provider", region: "", status: "Unknown",
  utilization: { cpu: "", memory: "", storage: "" }, tags: []
};
const categories = ["Virtual machine", "Container", "Database", "Storage", "Network", "Cloud service"];
const environments = ["Development", "Testing", "Staging", "Production"];
const statuses = ["Healthy", "Degraded", "Critical", "Maintenance", "Unknown"];

function formFromResource(resource) {
  return {
    name: resource.name,
    resourceId: resource.resourceId,
    category: resource.category,
    environment: resource.environment,
    provider: resource.provider,
    region: resource.region,
    status: resource.status,
    utilization: Object.fromEntries(["cpu", "memory", "storage"].map((key) => [key, resource.utilization?.[key] ?? ""])),
    tags: resource.tags || []
  };
}

export default function InfrastructurePage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "Admin";
  const [records, setRecords] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [filters, setFilters] = useState({ search: "", environment: "", status: "" });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [selected, setSelected] = useState(null);

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await listInfrastructure({
        page,
        limit: 10,
        ...(filters.search ? { search: filters.search } : {}),
        ...(filters.environment ? { environment: filters.environment } : {}),
        ...(filters.status ? { status: filters.status } : {})
      });
      setRecords(response.data.items);
      setPagination(response.pagination);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load infrastructure resources.");
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => { loadRecords(); }, [loadRecords]);

  function startCreate() {
    setEditing(null);
    setForm(initialForm);
    setFormOpen(true);
  }

  function startEdit(resource) {
    setEditing(resource);
    setForm(formFromResource(resource));
    setFormOpen(true);
  }

  async function submitForm(event) {
    event.preventDefault();
    const payload = {
      ...form,
      utilization: Object.fromEntries(Object.entries(form.utilization).map(([key, value]) => [key, value === "" ? null : Number(value)]))
    };
    try {
      if (editing) {
        await updateInfrastructure(editing._id, payload);
        toast.success("Infrastructure resource updated");
      } else {
        await createInfrastructure(payload);
        toast.success("Infrastructure resource created");
      }
      setFormOpen(false);
      setEditing(null);
      await loadRecords();
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Unable to save infrastructure resource");
    }
  }

  async function removeResource(resource) {
    if (!window.confirm(`Delete ${resource.name}? This action cannot be undone.`)) return;
    try {
      await deleteInfrastructure(resource._id);
      toast.success("Infrastructure resource deleted");
      if (selected?._id === resource._id) setSelected(null);
      await loadRecords();
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Unable to delete infrastructure resource");
    }
  }

  return (
    <>
      <PageHeader
        title="Infrastructure"
        description="Register and manage your infrastructure inventory"
        breadcrumbs={["Workspace", "Infrastructure"]}
        action={isAdmin && <button className="cp-action-button" onClick={startCreate}><Plus size={16} />Add resource</button>}
      />
      <div className="cp-demo-label"><span />DEMO DATA — records marked as simulated are not connected to a cloud provider</div>
      <section className="cp-panel cp-data-panel">
        <form className="cp-filter-bar" onSubmit={(event) => { event.preventDefault(); setPage(1); }}>
          <label className="cp-search-input"><Search size={16} /><input aria-label="Search resources" placeholder="Search resources..." value={filters.search} onChange={(event) => { setFilters({ ...filters, search: event.target.value }); setPage(1); }} /></label>
          <select aria-label="Filter by environment" value={filters.environment} onChange={(event) => { setFilters({ ...filters, environment: event.target.value }); setPage(1); }}>
            <option value="">All environments</option>{environments.map((item) => <option key={item}>{item}</option>)}
          </select>
          <select aria-label="Filter by status" value={filters.status} onChange={(event) => { setFilters({ ...filters, status: event.target.value }); setPage(1); }}>
            <option value="">All statuses</option>{statuses.map((item) => <option key={item}>{item}</option>)}
          </select>
          <span className="cp-record-count">{pagination.total} resources</span>
        </form>

        {formOpen && (
          <form className="cp-editor-form" onSubmit={submitForm}>
            <div className="cp-editor-heading"><strong>{editing ? "Edit resource" : "Register infrastructure"}</strong><button type="button" className="cp-text-button" onClick={() => setFormOpen(false)}>Cancel</button></div>
            <div className="cp-form-grid">
              <label>Name<input required minLength="2" maxLength="160" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
              <label>Resource ID<input required minLength="2" maxLength="160" value={form.resourceId} onChange={(event) => setForm({ ...form, resourceId: event.target.value })} /></label>
              <label>Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
              <label>Environment<select value={form.environment} onChange={(event) => setForm({ ...form, environment: event.target.value })}>{environments.map((item) => <option key={item}>{item}</option>)}</select></label>
              <label>Provider<input maxLength="120" value={form.provider} onChange={(event) => setForm({ ...form, provider: event.target.value })} /></label>
              <label>Region<input maxLength="120" value={form.region} onChange={(event) => setForm({ ...form, region: event.target.value })} /></label>
              <label>Status<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>{statuses.map((item) => <option key={item}>{item}</option>)}</select></label>
              {["cpu", "memory", "storage"].map((metric) => <label key={metric}>{metric[0].toUpperCase() + metric.slice(1)} utilization (%)<input type="number" min="0" max="100" step="0.1" value={form.utilization[metric]} onChange={(event) => setForm({ ...form, utilization: { ...form.utilization, [metric]: event.target.value } })} /></label>)}
            </div>
            <div className="cp-editor-actions"><button className="cp-action-button" type="submit">{editing ? "Save changes" : "Create resource"}</button></div>
          </form>
        )}

        {loading ? <div className="cp-table-loading"><Skeleton rows={5} /></div> : error ? (
          <div className="cp-error-state" role="alert"><p>{error}</p><button className="cp-text-button" onClick={loadRecords}>Retry</button></div>
        ) : records.length === 0 ? (
          <EmptyState title="No infrastructure found" description="Adjust filters or register your first infrastructure resource." />
        ) : (
          <div className="cp-table-wrap">
            <table className="cp-data-table">
              <thead><tr><th>Resource</th><th>Category</th><th>Environment</th><th>Health</th><th>Utilization</th><th>Provider</th>{isAdmin && <th>Actions</th>}</tr></thead>
              <tbody>{records.map((resource) => (
                <tr key={resource._id} className={selected?._id === resource._id ? "selected" : ""}>
                  <td><button className="cp-record-link" onClick={() => setSelected(selected?._id === resource._id ? null : resource)}><span className="cp-record-icon"><Server size={15} /></span><span><strong>{resource.name}</strong><small>{resource.resourceId}</small></span></button></td>
                  <td>{resource.category}</td><td>{resource.environment}</td><td><StatusBadge status={resource.status} /></td>
                  <td><span className="cp-util-text">CPU {resource.utilization?.cpu ?? "—"}% <i>·</i> MEM {resource.utilization?.memory ?? "—"}%</span></td>
                  <td>{resource.provider || "—"}{resource.isDemo && <small className="cp-demo-tag">SIMULATED</small>}</td>
                  {isAdmin && <td><div className="cp-row-actions"><button aria-label={`Edit ${resource.name}`} onClick={() => startEdit(resource)}><Pencil size={15} /></button><button aria-label={`Delete ${resource.name}`} onClick={() => removeResource(resource)}><Trash2 size={15} /></button></div></td>}
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
        {selected && <div className="cp-detail-strip"><div><strong>{selected.name}</strong><span>{selected.resourceId}</span></div><div>Region <strong>{selected.region || "Unspecified"}</strong></div><div>Storage <strong>{selected.utilization?.storage ?? "—"}%</strong></div><button className="cp-text-button" onClick={() => setSelected(null)}>Close</button></div>}
        {!loading && pagination.pages > 1 && <div className="cp-pagination"><span>Page {pagination.page} of {pagination.pages}</span><div><button disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>Previous</button><button disabled={page >= pagination.pages} onClick={() => setPage((value) => value + 1)}>Next</button></div></div>}
      </section>
    </>
  );
}
