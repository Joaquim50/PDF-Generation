import PageHeader from "../ui/PageHeader";
import StatCard from "../ui/StatCard";
import DataTable from "../ui/DataTable";
import EmptyState from "../ui/EmptyState";

export default function DashboardView({ users, letterheads, reports }) {
  const columns = [
    { header: "File Name", key: "originalName" },
    { header: "Created By", key: "createdBy" },
    {
      header: "Date/Time",
      key: "createdAt",
      render: (row) => new Date(row.createdAt).toLocaleString()
    }
  ];

  return (
    <section className="content-panel">
      <PageHeader title="Dashboard" subtitle="Welcome back. Here is your report operations summary." />

      <div className="stat-grid">
        <StatCard label="Total Reports" value={reports.length} hint="Generated reports in history" />
        <StatCard label="Total Users" value={users.length} hint="Registered portal users" />
        <StatCard label="Active Users" value={users.filter((u) => u.status === "Active").length} hint="Currently active accounts" />
        <StatCard label="Letterheads" value={letterheads.length} hint="Uploaded templates" />
      </div>

      <div className="table-card mt-20">
        <div className="table-title">Recent Reports</div>
        <DataTable
          columns={columns}
          rows={reports.slice(0, 8)}
          empty={<EmptyState title="No reports generated yet" description="Generate your first report from the Reports module." />}
        />
      </div>
    </section>
  );
}
