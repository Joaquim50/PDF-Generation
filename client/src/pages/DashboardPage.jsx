import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import AppLayout from "../components/layout/AppLayout";
import DashboardView from "../components/views/DashboardView";
import UsersView from "../components/views/UsersView";
import LetterheadsView from "../components/views/LetterheadsView";
import ReportsView from "../components/views/ReportsView";
import Toast from "../components/ui/Toast";

let toastId = 1;

export default function DashboardPage() {
  const [page, setPage] = useState("dashboard");
  const [settingsOpen, setSettingsOpen] = useState(true);
  const [users, setUsers] = useState([]);
  const [letterheads, setLetterheads] = useState([]);
  const [reports, setReports] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [toasts, setToasts] = useState([]);

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const isAdmin = user?.role === "Admin";

  const pushToast = (type, message) => {
    const id = toastId++;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const removeToast = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

  const refresh = async () => {
    try {
      const base = [api.get("/letterheads"), api.get("/reports/history")];
      if (isAdmin) base.push(api.get("/users"));
      const [lhRes, reportsRes, usersRes] = await Promise.all(base);
      setLetterheads(lhRes.data);
      setReports(reportsRes.data);
      setUsers(usersRes?.data || []);
    } catch (error) {
      pushToast("error", error.response?.data?.message || "Failed to load dashboard data");
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const sortedReports = useMemo(
    () => [...reports].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [reports]
  );

  const createUser = async (payload) => {
    try {
      await api.post("/users", payload);
      await refresh();
      pushToast("success", "User added successfully");
    } catch (error) {
      pushToast("error", error.response?.data?.message || "Could not create user");
    }
  };

  const updateUser = async (id, payload) => {
    try {
      await api.put(`/users/${id}`, payload);
      await refresh();
      pushToast("success", "User updated");
    } catch (error) {
      pushToast("error", error.response?.data?.message || "Could not update user");
    }
  };

  const deleteUser = async (id) => {
    try {
      await api.delete(`/users/${id}`);
      await refresh();
      pushToast("success", "User deleted");
    } catch (error) {
      pushToast("error", error.response?.data?.message || "Could not delete user");
    }
  };

  const uploadLetterhead = async ({ name, file, setAsDefault, layout }) => {
    if (!file) return pushToast("error", "Please upload a letterhead file");

    try {
      const form = new FormData();
      form.append("name", name || file.name);
      form.append("letterhead", file);
      form.append("setAsDefault", setAsDefault ? "true" : "false");
      form.append("headerHeight", layout.headerHeight);
      form.append("footerHeight", layout.footerHeight);
      form.append("leftMargin", layout.leftMargin);
      form.append("rightMargin", layout.rightMargin);
      form.append("contentScalePercent", layout.contentScalePercent);
      form.append("verticalOffset", layout.verticalOffset);
      form.append("horizontalOffset", layout.horizontalOffset);
      await api.post("/letterheads", form);
      await refresh();
      pushToast("success", "Letterhead uploaded");
    } catch (error) {
      pushToast("error", error.response?.data?.message || "Could not upload letterhead");
    }
  };

  const updateLetterheadLayout = async (id, layout) => {
    try {
      await api.patch(`/letterheads/${id}/layout`, layout);
      await refresh();
      pushToast("success", "Letterhead layout updated");
    } catch (error) {
      pushToast("error", error.response?.data?.message || "Could not update layout");
    }
  };

  const setDefaultLetterhead = async (id) => {
    try {
      await api.patch(`/letterheads/${id}/default`);
      await refresh();
      pushToast("success", "Default letterhead updated");
    } catch (error) {
      pushToast("error", error.response?.data?.message || "Could not set default letterhead");
    }
  };

  const deleteLetterhead = async (id) => {
    try {
      await api.delete(`/letterheads/${id}`);
      await refresh();
      pushToast("success", "Letterhead deleted");
    } catch (error) {
      pushToast("error", error.response?.data?.message || "Could not delete letterhead");
    }
  };

  const generateReport = async (file, letterheadId) => {
    if (!file) return pushToast("error", "Please upload a report PDF");
    setGenerating(true);
    try {
      const form = new FormData();
      form.append("report", file);
      if (letterheadId) {
        form.append("letterheadId", letterheadId);
      }
      await api.post("/reports/process", form);
      await refresh();
      pushToast("success", "Report generated successfully");
    } catch (error) {
      pushToast("error", error.response?.data?.message || "Failed to generate report");
    } finally {
      setGenerating(false);
    }
  };

  const deleteReport = async (id) => {
    try {
      await api.delete(`/reports/${id}`);
      await refresh();
      pushToast("success", "Report deleted");
    } catch (error) {
      pushToast("error", error.response?.data?.message || "Could not delete report");
    }
  };

  const logout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  return (
    <>
      <AppLayout
        user={user}
        page={page}
        onPageChange={setPage}
        settingsOpen={settingsOpen}
        onToggleSettings={() => setSettingsOpen((v) => !v)}
        onLogout={logout}
      >
        {page === "dashboard" && <DashboardView users={users} letterheads={letterheads} reports={sortedReports} />}

        {page === "reports" && (
          <ReportsView
            reports={sortedReports}
            letterheads={letterheads}
            generating={generating}
            onGenerate={generateReport}
            onDelete={deleteReport}
            onOpenLetterheads={() => setPage("settings-letterheads")}
          />
        )}

        {page === "settings-users" && (
          <UsersView
            users={users}
            isAdmin={isAdmin}
            onCreate={createUser}
            onUpdate={updateUser}
            onDelete={deleteUser}
          />
        )}

        {page === "settings-letterheads" && (
          <LetterheadsView
            letterheads={letterheads}
            isAdmin={isAdmin}
            onUpload={uploadLetterhead}
            onSetDefault={setDefaultLetterhead}
            onDelete={deleteLetterhead}
            onUpdateLayout={updateLetterheadLayout}
          />
        )}
      </AppLayout>

      <Toast items={toasts} remove={removeToast} />
    </>
  );
}
