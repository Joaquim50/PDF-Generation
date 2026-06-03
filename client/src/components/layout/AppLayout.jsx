import Sidebar from "./Sidebar";
import Header from "./Header";

export default function AppLayout({
  user,
  page,
  onPageChange,
  settingsOpen,
  onToggleSettings,
  onLogout,
  children
}) {
  return (
    <div className="layout-root">
      <Sidebar
        page={page}
        onPageChange={onPageChange}
        settingsOpen={settingsOpen}
        onToggleSettings={onToggleSettings}
      />
      <div className="layout-main">
        <Header user={user} onLogout={onLogout} />
        <div className="layout-content">{children}</div>
      </div>
    </div>
  );
}
