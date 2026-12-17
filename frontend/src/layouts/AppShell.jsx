import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity, Bell, Boxes, ChevronDown, CircleGauge, Command,
  LayoutDashboard, LogOut, Menu, Moon, Search, ServerCog, Settings,
  Sun, Users, ClipboardList, X
} from "lucide-react";
import { useTheme } from "../context/ThemeContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import toast from "react-hot-toast";
import { listNotifications, markAllNotificationsRead, markNotificationRead } from "../services/notificationService.js";
import { listInfrastructure } from "../services/infrastructureService.js";
import { listServices } from "../services/serviceService.js";
import { listIncidents } from "../services/incidentService.js";
import { updatePreferences } from "../services/settingsService.js";

const navigation = [
  { label: "Overview", to: "/overview", icon: LayoutDashboard },
  { label: "Infrastructure", to: "/infrastructure", icon: ServerCog },
  { label: "Services", to: "/services", icon: Boxes },
  { label: "Monitoring", to: "/monitoring", icon: CircleGauge },
  { label: "Incidents", to: "/incidents", icon: Activity },
  { label: "Activity Logs", to: "/activity", icon: ClipboardList },
  { label: "Analytics", to: "/analytics", icon: Command },
];

export default function AppShell() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const currentLabel = navigation.find((item) => location.pathname.startsWith(item.to))?.label || "CloudPulse";
  const visibleNavigation = navigation.filter((item) => item.to !== "/analytics" || user?.role === "Admin");
  const initials = (user?.name || "User").split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  useEffect(() => {
    let active = true;
    listNotifications({ limit: 10 })
      .then((result) => {
        if (!active) return;
        setNotifications(result.items);
        setUnreadCount(result.unread);
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    function handleShortcut(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
      if (event.key === "Escape") {
        setSearchOpen(false);
        setNotificationsOpen(false);
        setMenuOpen(false);
      }
    }
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  useEffect(() => {
    const query = searchQuery.trim();
    if (!searchOpen || query.length < 2) {
      setSearchResults([]);
      setSearchLoading(false);
      return undefined;
    }

    let active = true;
    const timeout = window.setTimeout(async () => {
      setSearchLoading(true);
      const results = await Promise.all([
        listInfrastructure({ search: query, limit: 5 }).then((response) =>
          response.data.items.map((item) => ({ id: item._id, title: item.name, subtitle: item.resourceId, type: "Infrastructure", path: "/infrastructure" }))
        ),
        listServices({ search: query, limit: 5 }).then((response) =>
          response.data.items.map((item) => ({ id: item._id, title: item.name, subtitle: item.slug, type: "Service", path: "/services" }))
        ),
        listIncidents({ search: query, limit: 5 }).then((response) =>
          response.data.items.map((item) => ({ id: item._id, title: item.title, subtitle: `${item.severity} · ${item.status}`, type: "Incident", path: "/incidents" }))
        )
      ]).catch((requestError) => {
        if (active) toast.error(requestError.response?.data?.message || "Global search failed");
        return [];
      });
      if (active) setSearchResults(results.flat().slice(0, 10));
      if (active) setSearchLoading(false);
    }, 250);
    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [searchOpen, searchQuery]);

  async function toggleNotifications() {
    const opening = !notificationsOpen;
    setNotificationsOpen(opening);
    if (!opening) return;
    setNotificationsLoading(true);
    try {
      const result = await listNotifications();
      setNotifications(result.items);
      setUnreadCount(result.unread);
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Unable to load notifications");
    } finally {
      setNotificationsLoading(false);
    }
  }

  async function handleThemeToggle() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    try {
      await updatePreferences({ theme: nextTheme });
      toggleTheme();
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Unable to save theme preference");
    }
  }

  async function markAllRead() {
    try {
      await markAllNotificationsRead();
      setNotifications((items) => items.map((item) => ({ ...item, readAt: item.readAt || new Date().toISOString() })));
      setUnreadCount(0);
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Unable to update notifications");
    }
  }

  async function openNotification(notification) {
    if (!notification.readAt) {
      try {
        await markNotificationRead(notification._id);
        setNotifications((items) => items.map((item) => item._id === notification._id ? { ...item, readAt: new Date().toISOString() } : item));
        setUnreadCount((count) => Math.max(0, count - 1));
      } catch (requestError) {
        toast.error(requestError.response?.data?.message || "Unable to open notification");
        return;
      }
    }
    setNotificationsOpen(false);
    navigate(notification.link || "/incidents");
  }

  return (
    <div className={`cp-shell ${collapsed ? "cp-shell-collapsed" : ""}`}>
      <aside className={`cp-sidebar ${mobileOpen ? "cp-sidebar-open" : ""}`}>
        <div className="cp-brand">
          <span className="cp-brand-mark"><Activity size={20} /></span>
          <span className="cp-brand-name">CloudPulse</span>
          <button className="cp-icon-button cp-mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <nav className="cp-navigation" aria-label="Primary navigation">
          <span className="cp-nav-label">Workspace</span>
          {visibleNavigation.map(({ label, to, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `cp-nav-item ${isActive ? "active" : ""}`} onClick={() => setMobileOpen(false)}>
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <nav className="cp-navigation cp-navigation-bottom" aria-label="Administration">
          {user?.role === "Admin" && <NavLink to="/team" className={({ isActive }) => `cp-nav-item ${isActive ? "active" : ""}`} onClick={() => setMobileOpen(false)}>
            <Users size={18} /><span>Team</span>
          </NavLink>}
          <NavLink to="/settings" className={({ isActive }) => `cp-nav-item ${isActive ? "active" : ""}`} onClick={() => setMobileOpen(false)}>
            <Settings size={18} /><span>Settings</span>
          </NavLink>
          <button
            type="button"
            className="cp-nav-item cp-mobile-signout"
            onClick={() => {
              setMobileOpen(false);
              logout();
              navigate("/login", { replace: true });
            }}
          >
            <LogOut size={18} /><span>Sign out</span>
          </button>
        </nav>

        <button className="cp-collapse-button" onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
          <Menu size={17} />
        </button>
      </aside>

      {mobileOpen && <button className="cp-sidebar-backdrop" onClick={() => setMobileOpen(false)} aria-label="Close menu" />}

      <div className="cp-main">
        <header className="cp-topbar">
          <button className="cp-icon-button cp-mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Menu size={20} />
          </button>

          <button className="cp-global-search" onClick={() => setSearchOpen(true)}>
            <Search size={16} />
            <span>Search infrastructure, services, incidents...</span>
            <kbd>Ctrl K</kbd>
          </button>

          <div className="cp-topbar-actions">
            <button className="cp-icon-button" onClick={handleThemeToggle} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}>
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <div className="cp-popover-wrap">
              <button className="cp-icon-button cp-notification-button" onClick={toggleNotifications} aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}>
                <Bell size={18} />{unreadCount > 0 && <i />}
              </button>
              <AnimatePresence>
                {notificationsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.16 }}
                    className="cp-popover cp-notifications"
                  >
                    <div className="cp-popover-header"><strong>Notifications</strong><button disabled={unreadCount === 0} onClick={markAllRead}>Mark all read</button></div>
                    {notificationsLoading ? <div className="cp-notification-empty">Loading notifications...</div> : notifications.length === 0 ? <div className="cp-notification-empty">No notifications to display.</div> : notifications.map((notification) => (
                      <button className={`cp-notification-item ${notification.readAt ? "" : "unread"}`} key={notification._id} onClick={() => openNotification(notification)}>
                        <span className={`cp-notification-dot ${notification.type === "incident" ? "critical" : "healthy"}`} />
                        <span><strong>{notification.title}</strong><small>{notification.message}</small><small>{new Date(notification.createdAt).toLocaleString()}</small></span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="cp-popover-wrap">
              <button className="cp-profile-button" onClick={() => setMenuOpen((value) => !value)} aria-label="User menu">
                <span>{initials}</span>
                <div><strong>{user?.name || "CloudPulse User"}</strong><small>{user?.role || "Member"}</small></div>
                <ChevronDown size={14} />
              </button>
              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.16 }}
                    className="cp-popover cp-profile-menu"
                  >
                    <NavLink to="/settings" onClick={() => setMenuOpen(false)}>Profile settings</NavLink>
                    <NavLink to="/settings" onClick={() => setMenuOpen(false)}>Security</NavLink>
                    <button onClick={() => {
                      setMenuOpen(false);
                      logout();
                      navigate("/login", { replace: true });
                    }}>Sign out</button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {searchOpen && (
          <div className="cp-search-modal" role="dialog" aria-modal="true" aria-label="Global search">
            <button className="cp-modal-backdrop" onClick={() => setSearchOpen(false)} aria-label="Close search" />
            <div className="cp-search-box">
              <Search size={18} />
              <input autoFocus value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} aria-label="Search CloudPulse" placeholder="Search infrastructure, services, and incidents..." />
              <kbd>Esc</kbd>
            </div>
            <section className="cp-search-results" aria-live="polite">
              {searchLoading ? <p>Searching workspace...</p> : searchQuery.trim().length < 2 ? <p>Enter at least 2 characters to search.</p> : searchResults.length === 0 ? <p>No matching records found.</p> : searchResults.map((item) => <button key={`${item.type}-${item.id}`} onClick={() => {
                setSearchOpen(false);
                setSearchQuery("");
                navigate(item.path);
              }}><span><strong>{item.title}</strong><small>{item.subtitle}</small></span><i>{item.type}</i></button>)}
            </section>
          </div>
        )}

        <main className="cp-content">
          <Outlet context={{ currentLabel }} />
        </main>
      </div>
    </div>
  );
}
