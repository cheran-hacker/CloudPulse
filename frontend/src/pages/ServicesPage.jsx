import { useCallback, useEffect, useState } from "react";
import { Boxes, Pencil, Plus, Search, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext.jsx";
import EmptyState from "../components/EmptyState.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Skeleton from "../components/Skeleton.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { createService, deleteService, listServices, updateService } from "../services/serviceService.js";

const initialForm = { name: "", slug: "", description: "", ownerEmail: "", environments: ["Development"], status: "Unknown" };
const environments = ["Development", "Testing", "Staging", "Production"];
const statuses = ["Operational", "Degraded", "Critical", "Maintenance", "Unknown"];

export default function ServicesPage() {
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

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await listServices({
        page,
        limit: 10,
        ...(filters.search ? { search: filters.search } : {}),
        ...(filters.environment ? { environment: filters.environment } : {}),
        ...(filters.status ? { status: filters.status } : {})
      });
      setRecords(response.data.items);
      setPagination(response.pagination);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load services.");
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

  function startEdit(service) {
    setEditing(service);
    setForm({
      name: service.name,
      slug: service.slug,
      description: service.description || "",
      ownerEmail: service.owner?.email || "",
      environments: service.environments || [],
      status: service.status
    });
    setFormOpen(true);
  }

  async function submitForm(event) {
    event.preventDefault();
    const payload = {
      ...form,
      ownerEmail: editing ? form.ownerEmail.trim() : (form.ownerEmail.trim() || undefined)
    };
    try {
      if (editing) {
        await updateService(editing._id, payload);
        toast.success("Service updated");
      } else {
        await createService(payload);
        toast.success("Service created");
      }
      setFormOpen(false);
      setEditing(null);
      await loadRecords();
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Unable to save service");
    }
  }

  async function removeService(service) {
    if (!window.confirm(`Delete ${service.name}?`)) return;
    try {
      await deleteService(service._id);
      toast.success("Service deleted");
      await loadRecords();
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Unable to delete service");
    }
  }

  function toggleEnvironment(value) {
    setForm((current) => ({
      ...current,
      environments: current.environments.includes(value)
        ? current.environments.filter((item) => item !== value)
        : [...current.environments, value]
    }));
  }

  return (
    <>
      <PageHeader
        title="Services"
        description="Map service ownership, environment coverage, and dependencies"
        breadcrumbs={["Workspace", "Services"]}
        action={isAdmin && <button className="cp-action-button" onClick={startCreate}><Plus size={16} />Add service</button>}
      />
      <div className="cp-demo-label"><span />Provider health integrations are not connected; seeded service health is simulated</div>
      <section className="cp-panel cp-data-panel">
        <form className="cp-filter-bar" onSubmit={(event) => { event.preventDefault(); setPage(1); }}>
          <label className="cp-search-input"><Search size={16} /><input aria-label="Search services" placeholder="Search services..." value={filters.search} onChange={(event) => { setFilters({ ...filters, search: event.target.value }); setPage(1); }} /></label>
          <select aria-label="Filter services by environment" value={filters.environment} onChange={(event) => { setFilters({ ...filters, environment: event.target.value }); setPage(1); }}>
            <option value="">All environments</option>{environments.map((item) => <option key={item}>{item}</option>)}
          </select>
          <select aria-label="Filter services by status" value={filters.status} onChange={(event) => { setFilters({ ...filters, status: event.target.value }); setPage(1); }}>
            <option value="">All statuses</option>{statuses.map((item) => <option key={item}>{item}</option>)}
          </select>
          <span className="cp-record-count">{pagination.total} services</span>
        </form>

        {formOpen && <form className="cp-editor-form" onSubmit={submitForm}>
          <div className="cp-editor-heading"><strong>{editing ? "Edit service" : "Create service"}</strong><button type="button" className="cp-text-button" onClick={() => setFormOpen(false)}>Cancel</button></div>
          <div className="cp-form-grid">
            <label>Name<input required minLength="2" maxLength="160" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
            <label>Slug<input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength="160" placeholder="payments-api" value={form.slug} onChange={(event) => setForm({ ...form, slug: event.target.value })} /></label>
            <label>Owner email<input type="email" placeholder="engineer@company.com" value={form.ownerEmail} onChange={(event) => setForm({ ...form, ownerEmail: event.target.value })} /></label>
            <label>Status<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>{statuses.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="cp-wide-field">Description<textarea maxLength="1000" rows="2" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
            <fieldset className="cp-environment-field"><legend>Environments</legend>{environments.map((environment) => <label key={environment}><input type="checkbox" checked={form.environments.includes(environment)} onChange={() => toggleEnvironment(environment)} />{environment}</label>)}</fieldset>
          </div>
          <div className="cp-editor-actions"><button className="cp-action-button" type="submit">{editing ? "Save changes" : "Create service"}</button></div>
        </form>}

        {loading ? <div className="cp-table-loading"><Skeleton rows={5} /></div> : error ? (
          <div className="cp-error-state" role="alert"><p>{error}</p><button className="cp-text-button" onClick={loadRecords}>Retry</button></div>
        ) : records.length === 0 ? (
          <EmptyState title="No services found" description="Adjust the filters or add your first service to get started." />
        ) : (
          <div className="cp-table-wrap">
            <table className="cp-data-table">
              <thead><tr><th>Service</th><th>Owner</th><th>Environments</th><th>Status</th><th>Dependencies</th>{isAdmin && <th>Actions</th>}</tr></thead>
              <tbody>{records.map((service) => (
                <tr key={service._id}>
                  <td><span className="cp-record-link"><span className="cp-record-icon"><Boxes size={15} /></span><span><strong>{service.name}</strong><small>{service.slug}</small></span></span></td>
                  <td>{service.owner?.name || "Unassigned"}{service.owner?.email && <small className="cp-cell-secondary">{service.owner.email}</small>}</td>
                  <td><div className="cp-chip-list">{service.environments?.length ? service.environments.map((environment) => <span className="cp-chip" key={environment}>{environment}</span>) : "—"}</div></td>
                  <td><StatusBadge status={service.status} /></td>
                  <td>{service.dependencies?.length ? service.dependencies.map((item) => item.name).join(", ") : "None"}</td>
                  {isAdmin && <td><div className="cp-row-actions"><button aria-label={`Edit ${service.name}`} onClick={() => startEdit(service)}><Pencil size={15} /></button><button aria-label={`Delete ${service.name}`} onClick={() => removeService(service)}><Trash2 size={15} /></button></div></td>}
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
        {!loading && pagination.pages > 1 && <div className="cp-pagination"><span>Page {pagination.page} of {pagination.pages}</span><div><button disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>Previous</button><button disabled={page >= pagination.pages} onClick={() => setPage((value) => value + 1)}>Next</button></div></div>}
      </section>
    </>
  );
}
