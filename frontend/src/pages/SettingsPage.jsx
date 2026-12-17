import { useEffect, useState } from "react";
import { Bell, LockKeyhole, Save, UserRound } from "lucide-react";
import toast from "react-hot-toast";
import PageHeader from "../components/PageHeader.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import { changePassword, getConfiguration, getPreferences, getProfile, updateConfiguration, updatePreferences, updateProfile } from "../services/settingsService.js";
import { useNavigate } from "react-router-dom";

const defaultPreferences = { theme: "dark", notifications: { incidents: true, system: true, email: false } };
const defaultConfiguration = { defaultEnvironment: "Development", incidentAutoAssignEnabled: false, cpuAlertThreshold: 85, memoryAlertThreshold: 85 };

export default function SettingsPage() {
  const { user, logout, updateUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [profile, setProfile] = useState({ name: "", avatarUrl: "" });
  const [preferences, setPreferences] = useState(defaultPreferences);
  const [configuration, setConfiguration] = useState(defaultConfiguration);
  const [password, setPassword] = useState({ currentPassword: "", newPassword: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const isAdmin = user?.role === "Admin";

  useEffect(() => {
    let active = true;
    Promise.all([
      getProfile(),
      getPreferences(),
      isAdmin ? getConfiguration() : Promise.resolve(null)
    ]).then(([profileData, preferencesData, configData]) => {
      if (!active) return;
      setProfile({ name: profileData.name, avatarUrl: profileData.avatarUrl || "" });
      setPreferences({
        ...defaultPreferences,
        ...preferencesData,
        notifications: { ...defaultPreferences.notifications, ...preferencesData.notifications }
      });
      if (preferencesData.theme && preferencesData.theme !== document.documentElement.dataset.theme) {
        toggleTheme();
      }
      if (configData) setConfiguration(configData);
    }).catch((requestError) => {
      if (active) setError(requestError.response?.data?.message || "Unable to load account settings.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [isAdmin]);

  async function saveProfile(event) {
    event.preventDefault();
    try {
      const updated = await updateProfile({ name: profile.name, avatarUrl: profile.avatarUrl || null });
      updateUser(updated);
      toast.success("Profile updated");
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Unable to update profile");
    }
  }

  async function savePreferences(event) {
    event.preventDefault();
    try {
      const saved = await updatePreferences(preferences);
      if (saved.theme !== theme) toggleTheme();
      localStorage.setItem("cloudpulse-theme", saved.theme);
      toast.success("Preferences saved");
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Unable to save preferences");
    }
  }

  async function savePassword(event) {
    event.preventDefault();
    try {
      await changePassword(password);
      toast.success("Password changed. Please sign in again.");
      logout();
      navigate("/login", { replace: true });
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Unable to change password");
    }
  }

  async function saveConfiguration(event) {
    event.preventDefault();
    try {
      const saved = await updateConfiguration({
        ...configuration,
        cpuAlertThreshold: Number(configuration.cpuAlertThreshold),
        memoryAlertThreshold: Number(configuration.memoryAlertThreshold)
      });
      setConfiguration(saved);
      toast.success("Workspace configuration updated");
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Unable to update configuration");
    }
  }

  if (loading) return <><PageHeader title="Settings" description="Configure your profile and workspace preferences" breadcrumbs={["Workspace", "Settings"]} /><div className="cp-route-loading">Loading account settings...</div></>;
  if (error) return <><PageHeader title="Settings" description="Configure your profile and workspace preferences" breadcrumbs={["Workspace", "Settings"]} /><div className="cp-panel cp-error-state" role="alert"><p>{error}</p></div></>;

  return (
    <>
      <PageHeader title="Settings" description="Configure your profile, security, and workspace preferences" breadcrumbs={["Workspace", "Settings"]} />
      <div className="cp-settings-layout">
        <section className="cp-panel cp-settings-card">
          <div className="cp-settings-title"><UserRound size={17} /><div><strong>Profile</strong><span>Personal account information</span></div></div>
          <form onSubmit={saveProfile}>
            <label>Full name<input required minLength="2" maxLength="120" value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} /></label>
            <label>Email address<input disabled value={user?.email || ""} /></label>
            <label>Avatar URL<input type="url" maxLength="500" value={profile.avatarUrl} onChange={(event) => setProfile({ ...profile, avatarUrl: event.target.value })} placeholder="https://..." /></label>
            <button className="cp-action-button" type="submit"><Save size={14} />Save profile</button>
          </form>
        </section>

        <section className="cp-panel cp-settings-card">
          <div className="cp-settings-title"><Bell size={17} /><div><strong>Preferences & notifications</strong><span>Personal display and notification settings</span></div></div>
          <form onSubmit={savePreferences}>
            <label>Theme<select value={preferences.theme} onChange={(event) => setPreferences({ ...preferences, theme: event.target.value })}><option value="dark">Dark</option><option value="light">Light</option></select></label>
            {Object.entries({ incidents: "Incident notifications", system: "System notifications", email: "Email notifications (preference only)" }).map(([key, label]) => <label className="cp-toggle-row" key={key}><span>{label}</span><input type="checkbox" checked={Boolean(preferences.notifications[key])} onChange={(event) => setPreferences({ ...preferences, notifications: { ...preferences.notifications, [key]: event.target.checked } })} /></label>)}
            <button className="cp-action-button" type="submit"><Save size={14} />Save preferences</button>
          </form>
        </section>

        <section className="cp-panel cp-settings-card">
          <div className="cp-settings-title"><LockKeyhole size={17} /><div><strong>Security</strong><span>Update your account password</span></div></div>
          <form onSubmit={savePassword}>
            <label>Current password<input type="password" required minLength="8" maxLength="128" value={password.currentPassword} onChange={(event) => setPassword({ ...password, currentPassword: event.target.value })} /></label>
            <label>New password<input type="password" required minLength="12" maxLength="128" value={password.newPassword} onChange={(event) => setPassword({ ...password, newPassword: event.target.value })} /></label>
            <small className="cp-form-help">Changing your password revokes existing sessions and signs you out.</small>
            <button className="cp-action-button" type="submit">Change password</button>
          </form>
        </section>

        {isAdmin && <section className="cp-panel cp-settings-card">
          <div className="cp-settings-title"><Save size={17} /><div><strong>Workspace configuration</strong><span>Organization-wide operating defaults</span></div></div>
          <form onSubmit={saveConfiguration}>
            <label>Default environment<select value={configuration.defaultEnvironment} onChange={(event) => setConfiguration({ ...configuration, defaultEnvironment: event.target.value })}>{["Development", "Testing", "Staging", "Production"].map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>CPU alert threshold (%)<input type="number" min="1" max="100" value={configuration.cpuAlertThreshold} onChange={(event) => setConfiguration({ ...configuration, cpuAlertThreshold: event.target.value })} /></label>
            <label>Memory alert threshold (%)<input type="number" min="1" max="100" value={configuration.memoryAlertThreshold} onChange={(event) => setConfiguration({ ...configuration, memoryAlertThreshold: event.target.value })} /></label>
            <label className="cp-toggle-row"><span>Enable incident auto-assignment</span><input type="checkbox" checked={Boolean(configuration.incidentAutoAssignEnabled)} onChange={(event) => setConfiguration({ ...configuration, incidentAutoAssignEnabled: event.target.checked })} /></label>
            <button className="cp-action-button" type="submit">Save configuration</button>
          </form>
        </section>}
      </div>
    </>
  );
}
