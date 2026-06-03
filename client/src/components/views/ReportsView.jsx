import { useEffect, useMemo, useState } from "react";
import PageHeader from "../ui/PageHeader";
import Button from "../ui/Button";
import Badge from "../ui/Badge";
import DataTable from "../ui/DataTable";
import EmptyState from "../ui/EmptyState";
import Modal from "../ui/Modal";
import UploadDropzone from "../ui/UploadDropzone";

export default function ReportsView({
  reports,
  letterheads,
  generating,
  onGenerate,
  onDelete,
  onOpenLetterheads
}) {
  const [reportFile, setReportFile] = useState(null);
  const [reportFilePages, setReportFilePages] = useState(null);
  const [previewReport, setPreviewReport] = useState(null);
  const [selectedLetterheadId, setSelectedLetterheadId] = useState("");
  const [showSourcePreview, setShowSourcePreview] = useState(false);
  const [sourcePreviewUrl, setSourcePreviewUrl] = useState(null);

  useEffect(() => {
    if (!reportFile) {
      setSourcePreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(reportFile);
    setSourcePreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [reportFile]);

  const defaultLetterhead = useMemo(() => letterheads.find((l) => l.isDefault), [letterheads]);

  useEffect(() => {
    if (!selectedLetterheadId && defaultLetterhead) {
      setSelectedLetterheadId(String(defaultLetterhead.id));
    }
  }, [defaultLetterhead, selectedLetterheadId]);

  const chosenLetterhead = useMemo(() => {
    if (selectedLetterheadId) {
      return letterheads.find((l) => String(l.id) === String(selectedLetterheadId));
    }
    return defaultLetterhead;
  }, [letterheads, selectedLetterheadId, defaultLetterhead]);

  const canGenerate = Boolean(reportFile && chosenLetterhead && !generating);

  const onReportFileChange = (file) => {
    setReportFile(file);
    if (!file) setReportFilePages(null);
  };

  const exportCsv = () => {
    const header = ["File Name", "Created By", "Date/Time", "Status"];
    const rows = reports.map((r) => [r.originalName, r.createdBy, new Date(r.createdAt).toLocaleString(), "Generated"]);
    const csv = [header, ...rows].map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "report-history.csv";
    a.click();
  };

  const generate = async () => {
    if (!canGenerate) return;
    await onGenerate(reportFile, selectedLetterheadId || undefined);
    setReportFile(null);
    setReportFilePages(null);
  };

  const latest = reports[0];

  const downloadWithAuth = async (downloadUrl, fileName = "report.pdf") => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const response = await fetch(downloadUrl, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (!response.ok) {
      throw new Error("Download failed");
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const columns = [
    { header: "File Name", key: "originalName" },
    { header: "Created By", key: "createdBy" },
    { header: "Date/Time", key: "createdAt", render: (row) => new Date(row.createdAt).toLocaleString() },
    { header: "Status", key: "status", render: () => <Badge tone="success">Generated</Badge> },
    {
      header: "Actions",
      key: "actions",
      render: (row) => (
        <div className="action-row">
          <button className="icon-circle" title="Preview" onClick={() => { setPreviewReport(row); }}>👁</button>
          <button
            className="icon-circle"
            title="Download"
            onClick={() => downloadWithAuth(row.downloadUrl, row.finalFileName)}
          >
            ↓
          </button>
          <button className="icon-circle danger" title="Delete" onClick={() => onDelete(row.id)}>🗑</button>
        </div>
      )
    }
  ];

  return (
    <section className="content-panel">
      <PageHeader title="Reports" subtitle="Upload reports, choose letterhead, generate, preview and download." />

      <div className="upload-card">
        
          <UploadDropzone
            label="Upload Report PDF"
            helper="Drag & drop report PDF or choose file"
            accept=".pdf"
            file={reportFile}
            onChange={onReportFileChange}
          />
          {/* {reportFile && (
            <p className="file-meta mt-12">
              <strong>{reportFile.name}</strong>{reportFilePages ? ` • ${reportFilePages} page(s)` : ""}
            </p>
          )} */}
        

        <div className="default-letterhead-box">
          <p className="muted-label">Selected Letterhead</p>
          <h4>{chosenLetterhead ? chosenLetterhead.name : "Not Set"}</h4>

          <div className="letterhead-picker-row">
            <select
              className="letterhead-picker"
              value={selectedLetterheadId}
              onChange={(e) => setSelectedLetterheadId(e.target.value)}
            >
              <option value="">Use Default</option>
              {letterheads.map((lh) => (
                <option key={lh.id} value={lh.id}>
                  {lh.name}{lh.isDefault ? " (Default)" : ""}
                </option>
              ))}
            </select>
          </div>

          {!chosenLetterhead && (
            <div className="warning-card">
              <p>No default letterhead is set.</p>
              <Button size="sm" variant="secondary" onClick={onOpenLetterheads}>Open Letterhead Management</Button>
            </div>
          )}
        </div>

        <div className="upload-actions">
          <Button onClick={generate} disabled={!canGenerate}>{generating ? "Generating..." : "Generate"}</Button>
          {reportFile && sourcePreviewUrl && (
            <Button variant="secondary" onClick={() => setShowSourcePreview(true)}>
              Preview Upload
            </Button>
          )}
          {latest && (
            <Button variant="secondary" onClick={() => { setPreviewReport(latest); }}>
              Preview
            </Button>
          )}
          {latest && (
            <Button variant="secondary" onClick={() => downloadWithAuth(latest.downloadUrl, latest.finalFileName)}>
              Download
            </Button>
          )}
        </div>
      </div>

      <div className="table-card mt-20">
        <div className="table-toolbar">
          <div className="table-title">Report History</div>
          <div className="table-toolbar-actions">
            <Button variant="secondary" icon="↓" onClick={exportCsv}>Export</Button>
          </div>
        </div>

        <DataTable
          columns={columns}
          rows={reports}
          empty={<EmptyState title="No reports generated yet" description="Upload a PDF and click Generate." />}
        />
      </div>

      <Modal
        open={showSourcePreview}
        title={reportFile ? `Preview Uploaded PDF: ${reportFile.name}` : "Preview Uploaded PDF"}
        onClose={() => setShowSourcePreview(false)}
        width="1020px"
      >
        {sourcePreviewUrl && (
          <iframe
            title="source-report-preview"
            src={sourcePreviewUrl}
            className="preview-frame"
          />
        )}
      </Modal>

      <Modal
        open={Boolean(previewReport)}
        title={previewReport ? previewReport.finalFileName : "Preview"}
        onClose={() => setPreviewReport(null)}
        width="1020px"
        actions={
          previewReport ? (
            <Button variant="primary" onClick={() => downloadWithAuth(previewReport.downloadUrl, previewReport.finalFileName)}>
              Download
            </Button>
          ) : null
        }
      >
        {previewReport && (
          <iframe
            title="report-preview"
            src={previewReport.previewUrl}
            className="preview-frame"
          />
        )}
      </Modal>
    </section>
  );
}
