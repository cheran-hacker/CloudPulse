import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2, Users } from "lucide-react";
import toast from "react-hot-toast";
import PageHeader from "../components/PageHeader.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Skeleton from "../components/Skeleton.jsx";
import { createTeam, createTeamUser, deleteTeam, listTeams, listTeamUsers, updateTeam, updateTeamUser } from "../services/teamService.js";

const initialAccount = { name: "", email: "", role: "Engineer", password: "" };
const initialTeam = { name: "", description: "", memberIds: [] };
const roles = ["Admin", "Engineer", "Viewer"];
const memberStatus = ["Active", "Invited", "Suspended"];

export default function TeamPage() {
  const [users, setUsers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [accountOpen, setAccountOpen] = useState(false);
  const [account, setAccount] = useState(initialAccount);
  const [teamOpen, setTeamOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState(null);
  const [teamForm, setTeamForm] = useState(initialTeam);
  const [memberEdits, setMemberEdits] = useState({});

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [usersResponse, teamsResponse] = await Promise.all([
        listTeamUsers({ page, limit: 20 }),
        listTeams()
      ]);
      setUsers(usersResponse.data.items);
      setPagination(usersResponse.pagination);
      setTeams(teamsResponse);
      setMemberEdits(Object.fromEntries(usersResponse.data.items.map((user) => [user._id, { role: user.role, status: user.status, name: user.name }])));
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load team management.");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { loadWorkspace(); }, [loadWorkspace]);

  async function addAccount(event) {
    event.preventDefault();
    try {
      await createTeamUser(account);
      toast.success("Workspace account created");
      setAccount(initialAccount);
      setAccountOpen(false);
      await loadWorkspace();
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Unable to create account");
    }
  }

  async function saveMember(user) {
    try {
      await updateTeamUser(user._id, memberEdits[user._id]);
      toast.success(`${memberEdits[user._id].name} updated`);
      await loadWorkspace();
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Unable to update member");
    }
  }

  function startCreateTeam() {
    setEditingTeam(null);
    setTeamForm(initialTeam);
    setTeamOpen(true);
  }

  function startEditTeam(team) {
    setEditingTeam(team);
    setTeamForm({
      name: team.name,
      description: team.description || "",
      memberIds: team.members.map((member) => typeof member.user === "object" ? member.user._id : member.user)
    });
    setTeamOpen(true);
  }

  async function submitTeam(event) {
    event.preventDefault();
    try {
      if (editingTeam) {
        await updateTeam(editingTeam._id, teamForm);
        toast.success("Team updated");
      } else {
        await createTeam(teamForm);
        toast.success("Team created");
      }
      setTeamOpen(false);
      await loadWorkspace();
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Unable to save team");
    }
  }

  async function removeTeam(team) {
    if (!window.confirm(`Delete the ${team.name} team? User accounts will not be deleted.`)) return;
    try {
      await deleteTeam(team._id);
      toast.success("Team deleted");
      await loadWorkspace();
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Unable to delete team");
    }
  }

  function toggleMember(id) {
    setTeamForm((current) => ({
      ...current,
      memberIds: current.memberIds.includes(id) ? current.memberIds.filter((memberId) => memberId !== id) : [...current.memberIds, id]
    }));
  }

  return (
    <>
      <PageHeader title="Team Management" description="Manage workspace accounts, roles, and engineering groups" breadcrumbs={["Workspace", "Team"]} action={<button className="cp-action-button" onClick={() => setAccountOpen((value) => !value)}><Plus size={15} />Add member</button>} />
      {error && <div className="cp-panel cp-error-state" role="alert"><p>{error}</p><button className="cp-text-button" onClick={loadWorkspace}>Retry</button></div>}
      {accountOpen && <form className="cp-panel cp-team-form" onSubmit={addAccount}>
        <div className="cp-editor-heading"><strong>Create workspace account</strong><button className="cp-text-button" type="button" onClick={() => setAccountOpen(false)}>Cancel</button></div>
        <div className="cp-form-grid">
          <label>Name<input required minLength="2" maxLength="120" value={account.name} onChange={(event) => setAccount({ ...account, name: event.target.value })} /></label>
          <label>Email<input required type="email" value={account.email} onChange={(event) => setAccount({ ...account, email: event.target.value })} /></label>
          <label>Role<select value={account.role} onChange={(event) => setAccount({ ...account, role: event.target.value })}>{roles.map((role) => <option key={role}>{role}</option>)}</select></label>
          <label>Temporary password<input required type="password" minLength="12" value={account.password} onChange={(event) => setAccount({ ...account, password: event.target.value })} /></label>
        </div>
        <p className="cp-form-help">No email provider is connected. Share initial credentials through your approved secure channel.</p>
        <div className="cp-editor-actions"><button className="cp-action-button" type="submit">Create account</button></div>
      </form>}
      <section className="cp-panel cp-data-panel cp-team-panel">
        <div className="cp-section-heading"><div><Users size={16} /><strong>Workspace members</strong><span>{pagination.total} accounts</span></div></div>
        {loading ? <div className="cp-table-loading"><Skeleton rows={5} /></div> : users.length === 0 ? <EmptyState title="No team members" description="Create the first workspace account." /> : (
          <div className="cp-table-wrap"><table className="cp-data-table">
            <thead><tr><th>Member</th><th>Role</th><th>Status</th><th>Last login</th><th>Actions</th></tr></thead>
            <tbody>{users.map((user) => <tr key={user._id}>
              <td><strong className="cp-user-name">{user.name}</strong><small className="cp-cell-secondary">{user.email}</small>{user.isDemo && <small className="cp-demo-tag">DEMO ACCOUNT</small>}</td>
              <td><select aria-label={`${user.name} role`} value={memberEdits[user._id]?.role || user.role} onChange={(event) => setMemberEdits({ ...memberEdits, [user._id]: { ...memberEdits[user._id], role: event.target.value } })}>{roles.map((role) => <option key={role}>{role}</option>)}</select></td>
              <td><select aria-label={`${user.name} status`} value={memberEdits[user._id]?.status || user.status} onChange={(event) => setMemberEdits({ ...memberEdits, [user._id]: { ...memberEdits[user._id], status: event.target.value } })}>{memberStatus.map((status) => <option key={status}>{status}</option>)}</select></td>
              <td>{user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : "Never"}</td>
              <td><div className="cp-row-actions"><button aria-label={`Save ${user.name}`} onClick={() => saveMember(user)}><Pencil size={14} /></button></div></td>
            </tr>)}</tbody>
          </table></div>
        )}
        {!loading && pagination.pages > 1 && <div className="cp-pagination"><span>Page {pagination.page} of {pagination.pages}</span><div><button disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>Previous</button><button disabled={page >= pagination.pages} onClick={() => setPage((value) => value + 1)}>Next</button></div></div>}
      </section>
      <section className="cp-panel cp-data-panel cp-team-panel cp-teams-section">
        <div className="cp-section-heading"><div><Users size={16} /><strong>Teams</strong><span>{teams.length} groups</span></div><button className="cp-text-button" onClick={startCreateTeam}>Create team</button></div>
        {loading ? <div className="cp-table-loading"><Skeleton rows={2} /></div> : teams.length === 0 ? <EmptyState title="No teams configured" description="Create a group to organize workspace members." /> : teams.map((team) => <article className="cp-team-card" key={team._id}>
          <div><strong>{team.name}</strong><p>{team.description || "No description"}</p><div className="cp-chip-list">{team.members.map((member) => <span className="cp-chip" key={member.user?._id || member.user}>{member.user?.name || "Former member"} · {member.role}</span>)}</div></div>
          <div className="cp-row-actions"><button aria-label={`Edit ${team.name}`} onClick={() => startEditTeam(team)}><Pencil size={14} /></button><button aria-label={`Delete ${team.name}`} onClick={() => removeTeam(team)}><Trash2 size={14} /></button></div>
        </article>)}
      </section>
      {teamOpen && <form className="cp-panel cp-team-form" onSubmit={submitTeam}>
        <div className="cp-editor-heading"><strong>{editingTeam ? "Edit team" : "Create team"}</strong><button className="cp-text-button" type="button" onClick={() => setTeamOpen(false)}>Cancel</button></div>
        <div className="cp-form-grid">
          <label>Team name<input required minLength="2" maxLength="120" value={teamForm.name} onChange={(event) => setTeamForm({ ...teamForm, name: event.target.value })} /></label>
          <label>Description<input maxLength="500" value={teamForm.description} onChange={(event) => setTeamForm({ ...teamForm, description: event.target.value })} /></label>
          <fieldset className="cp-member-picker"><legend>Active members</legend>{users.filter((user) => user.status === "Active").map((user) => <label key={user._id}><input type="checkbox" checked={teamForm.memberIds.includes(user._id)} onChange={() => toggleMember(user._id)} />{user.name} · {user.role}</label>)}</fieldset>
        </div>
        <div className="cp-editor-actions"><button className="cp-action-button" type="submit">Save team</button></div>
      </form>}
    </>
  );
}
