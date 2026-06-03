import { useMemo, useState } from "react";
import PageHeader from "../ui/PageHeader";
import StatCard from "../ui/StatCard";
import Button from "../ui/Button";
import Badge from "../ui/Badge";
import DataTable from "../ui/DataTable";
import EmptyState from "../ui/EmptyState";
import Modal from "../ui/Modal";

const emptyForm = { fullName: "", email: "", password: "", role: "Staff", status: "Active" };

function initials(name) {
  return (name || "U")
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function UsersView({ users, isAdmin, onCreate, onUpdate, onDelete }) {
  const [tab, setTab] = useState("All");
  const [query, setQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const filteredUsers = useMemo(() => {
    let list = users;
    if (tab !== "All") list = list.filter((u) => u.status === tab);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((u) => u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
    }
    return list;
  }, [users, tab, query]);

  const counts = {
    total: users.length,
    active: users.filter((u) => u.status === "Active").length,
    admin: users.filter((u) => u.role === "Admin").length,
    inactive: users.filter((u) => u.status === "Inactive").length
  };

  const exportCsv = () => {
    const header = ["User", "Email", "Role", "Status", "Last Login"];
    const rows = filteredUsers.map((u) => [u.fullName, u.email, u.role, u.status, u.lastLogin || "Never"]);
    const csv = [header, ...rows].map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "users.csv";
    a.click();
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (user) => {
    setEditingId(user.id);
    setForm({ fullName: user.fullName, email: user.email, password: "", role: user.role, status: user.status });
    setShowModal(true);
  };

  const saveUser = async (e) => {
    e.preventDefault();
    if (editingId) await onUpdate(editingId, form);
    else await onCreate(form);
    setShowModal(false);
  };

  const columns = [
    {
      header: "User",
      key: "fullName",
      render: (row) => (
        <div className="user-cell">
          <span className="avatar-sm">{initials(row.fullName)}</span>
          <span>{row.fullName}</span>
        </div>
      )
    },
    { header: "Email", key: "email" },
    { header: "Role", key: "role", render: (row) => <Badge tone={row.role === "Admin" ? "info" : "neutral"}>{row.role}</Badge> },
    { header: "Status", key: "status", render: (row) => <Badge tone={row.status === "Active" ? "success" : "neutral"}>{row.status}</Badge> },
    { header: "Last Login", key: "lastLogin", render: (row) => row.lastLogin ? new Date(row.lastLogin).toLocaleString() : "Never" },
    {
      header: "Actions",
      key: "actions",
      render: (row) => (
        <div className="action-row">
          <button className="icon-circle" title="View">👁</button>
          {isAdmin && <button className="icon-circle" title="Edit" onClick={() => openEdit(row)}>✎</button>}
          {isAdmin && <button className="icon-circle danger" title="Delete" onClick={() => onDelete(row.id)}>🗑</button>}
        </div>
      )
    }
  ];

  return (
    <section className="content-panel">
      <PageHeader
        title="Users"
        subtitle="Search, filter, and manage accounts"
        actions={isAdmin ? <Button icon="+" onClick={openCreate}>Add User</Button> : null}
      />

      <div className="stat-grid">
        <StatCard label="Total Users" value={counts.total} />
        <StatCard label="Active Users" value={counts.active} />
        <StatCard label="Admin Users" value={counts.admin} />
        <StatCard label="Inactive Users" value={counts.inactive} />
      </div>

      <div className="table-card mt-20">
        <div className="tabs-row">
          {[
            ["All", counts.total],
            ["Active", counts.active],
            ["Inactive", counts.inactive]
          ].map(([label, count]) => (
            <button key={label} className={`tab-pill ${tab === label ? "active" : ""}`} onClick={() => setTab(label)}>
              {label} <span>{count}</span>
            </button>
          ))}
        </div>

        <div className="table-toolbar">
          <input className="search-input" placeholder="Search by name or email" value={query} onChange={(e) => setQuery(e.target.value)} />
          <div className="table-toolbar-actions">
            <Button variant="secondary" icon="☰">Filters</Button>
            <Button variant="secondary" icon="↓" onClick={exportCsv}>Export</Button>
          </div>
        </div>

        <DataTable
          columns={columns}
          rows={filteredUsers}
          empty={<EmptyState title="No users found" description="Create a user to get started." />}
        />
      </div>

      <Modal
        open={showModal}
        title={editingId ? "Edit User" : "Add User"}
        onClose={() => setShowModal(false)}
        actions={<><Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button><Button form="user-form" type="submit">Save User</Button></>}
      >
        <form id="user-form" onSubmit={saveUser} className="form-grid">
          <label>
            Full Name
            <input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
          </label>
          <label>
            Email
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </label>
          <label>
            Password
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required={!editingId} placeholder={editingId ? "Optional" : "Required"} />
          </label>
          <label>
            Role
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}><option>Admin</option><option>Staff</option></select>
          </label>
          <label>
            Status
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option>Active</option><option>Inactive</option></select>
          </label>
        </form>
      </Modal>
    </section>
  );
}
