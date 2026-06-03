import metapressLogo from "../../assets/metapress-logo.png";

function Item({ active, children, onClick, sub = false }) {
  return (
    <button className={`side-item ${active ? "active" : ""} ${sub ? "sub" : ""}`.trim()} onClick={onClick}>
      {children}
    </button>
  );
}

export default function Sidebar({ page, onPageChange, settingsOpen, onToggleSettings }) {
  const openSettings = page.startsWith("settings") || settingsOpen;

  return (
    <aside className="sidebar-shell">
      <div className="brand-row">
        <img src={metapressLogo} alt="MetaPress" className="brand-logo-full" />
        <div className="brand-logo-icon" aria-hidden="true">M</div>
      </div>

      <div className="brand-copy">
        <h2>MetaPress</h2>
        <p>Letterhead PDF Automation</p>
      </div>

      <nav className="side-nav">
        <Item active={page === "dashboard"} onClick={() => onPageChange("dashboard")}>Dashboard</Item>
        <Item active={page === "reports"} onClick={() => onPageChange("reports")}>Reports</Item>
        <Item active={page.startsWith("settings")} onClick={onToggleSettings}>Settings</Item>

        {openSettings && (
          <div className="side-submenu">
            <Item sub active={page === "settings-users"} onClick={() => onPageChange("settings-users")}>Users</Item>
            <Item sub active={page === "settings-letterheads"} onClick={() => onPageChange("settings-letterheads")}>Letterhead Management</Item>
          </div>
        )}
      </nav>

      <div className="sidebar-footer-note">Powered by Metaphi Innovations Private Limited</div>
    </aside>
  );
}
