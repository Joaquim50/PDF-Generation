import { useState } from "react";
import PageHeader from "../ui/PageHeader";
import Button from "../ui/Button";
import Badge from "../ui/Badge";
import EmptyState from "../ui/EmptyState";
import Modal from "../ui/Modal";
import UploadDropzone from "../ui/UploadDropzone";

const defaults = {
  headerHeight: 120,
  footerHeight: 80,
  leftMargin: 35,
  rightMargin: 35,
  contentScalePercent: 100,
  verticalOffset: 0,
  horizontalOffset: 0
};

export default function LetterheadsView({ letterheads, isAdmin, onUpload, onSetDefault, onDelete, onUpdateLayout }) {
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState("");
  const [file, setFile] = useState(null);
  const [setAsDefault, setSetAsDefault] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");
  const [editingLayout, setEditingLayout] = useState(null);
  const [layout, setLayout] = useState(defaults);

  const submitUpload = async (e) => {
    e.preventDefault();
    await onUpload({ name, file, setAsDefault, layout });
    setShowModal(false);
    setName("");
    setFile(null);
    setSetAsDefault(false);
    setLayout(defaults);
  };

  const openLayoutEditor = (item) => {
    setEditingLayout(item);
    setLayout(item.layout || defaults);
  };

  const saveLayout = async (e) => {
    e.preventDefault();
    await onUpdateLayout(editingLayout.id, layout);
    setEditingLayout(null);
  };

  const hasItems = letterheads.length > 0;

  return (
    <section className="content-panel">
      <PageHeader
        title="Letterhead Management"
        subtitle="Upload and manage your letterhead templates"
        actions={isAdmin ? <Button icon="+" onClick={() => setShowModal(true)}>Upload Letterhead</Button> : null}
      />

      {!hasItems ? (
        <EmptyState
          title="No letterheads uploaded"
          description="Upload a PDF or image letterhead and set one as default."
          action={isAdmin ? <Button onClick={() => setShowModal(true)}>Upload First Letterhead</Button> : null}
        />
      ) : (
        <div className="letterhead-grid">
          {letterheads.map((item) => (
            <article className="letterhead-card" key={item.id}>
              <div className="letterhead-head">
                <h4>{item.name}</h4>
                {item.isDefault && <Badge tone="success">Default</Badge>}
              </div>
              <p>Type: {item.mimeType}</p>
              <p>Uploaded: {new Date(item.createdAt).toLocaleString()}</p>
              {/* <p>Header/Footer: {item.layout?.headerHeight ?? 120} / {item.layout?.footerHeight ?? 80}</p> */}
              <div className="action-row mt-12">
                <Button variant="secondary" size="sm" onClick={() => setPreviewUrl(item.previewUrl)}>Preview</Button>
                {/* {isAdmin && <Button variant="secondary" size="sm" onClick={() => openLayoutEditor(item)}>Layout</Button>} */}
                {isAdmin && <Button variant="secondary" size="sm" onClick={() => onSetDefault(item.id)}>Set Default</Button>}
                {isAdmin && <Button variant="danger" size="sm" onClick={() => onDelete(item.id)}>Delete</Button>}
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={showModal}
        title="Upload Letterhead"
        onClose={() => setShowModal(false)}
        actions={<><Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button><Button form="letterhead-form" type="submit">Upload</Button></>}
      >
        <form id="letterhead-form" onSubmit={submitUpload} className="form-stack">
          <label>
            Letterhead Name
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter letterhead name" required />
          </label>
          <UploadDropzone
            label="Upload PDF/Image"
            helper="Supported formats: PDF, PNG, JPG, JPEG, WEBP"
            accept=".pdf,.png,.jpg,.jpeg,.webp"
            file={file}
            onChange={setFile}
          />

          {/* <div className="form-grid">
            <label>Header height<input type="number" value={layout.headerHeight} onChange={(e) => setLayout({ ...layout, headerHeight: Number(e.target.value) })} /></label>
            <label>Footer height<input type="number" value={layout.footerHeight} onChange={(e) => setLayout({ ...layout, footerHeight: Number(e.target.value) })} /></label>
            <label>Left margin<input type="number" value={layout.leftMargin} onChange={(e) => setLayout({ ...layout, leftMargin: Number(e.target.value) })} /></label>
            <label>Right margin<input type="number" value={layout.rightMargin} onChange={(e) => setLayout({ ...layout, rightMargin: Number(e.target.value) })} /></label>
            <label>Content scale %<input type="number" value={layout.contentScalePercent} onChange={(e) => setLayout({ ...layout, contentScalePercent: Number(e.target.value) })} /></label>
            <label>Vertical offset<input type="number" value={layout.verticalOffset} onChange={(e) => setLayout({ ...layout, verticalOffset: Number(e.target.value) })} /></label>
            <label>Horizontal offset<input type="number" value={layout.horizontalOffset} onChange={(e) => setLayout({ ...layout, horizontalOffset: Number(e.target.value) })} /></label>
          </div> */}

          <label className="checkbox-row">
            <input type="checkbox" checked={setAsDefault} onChange={(e) => setSetAsDefault(e.target.checked)} />
            <span>Set as default letterhead</span>
          </label>
        </form>
      </Modal>

      <Modal
        open={Boolean(editingLayout)}
        title={editingLayout ? `Layout Settings - ${editingLayout.name}` : "Layout Settings"}
        onClose={() => setEditingLayout(null)}
        actions={<><Button variant="secondary" onClick={() => setEditingLayout(null)}>Cancel</Button><Button form="layout-form" type="submit">Save</Button></>}
      >
        <form id="layout-form" onSubmit={saveLayout} className="form-grid">
          <label>Header height<input type="number" value={layout.headerHeight} onChange={(e) => setLayout({ ...layout, headerHeight: Number(e.target.value) })} /></label>
          <label>Footer height<input type="number" value={layout.footerHeight} onChange={(e) => setLayout({ ...layout, footerHeight: Number(e.target.value) })} /></label>
          <label>Left margin<input type="number" value={layout.leftMargin} onChange={(e) => setLayout({ ...layout, leftMargin: Number(e.target.value) })} /></label>
          <label>Right margin<input type="number" value={layout.rightMargin} onChange={(e) => setLayout({ ...layout, rightMargin: Number(e.target.value) })} /></label>
          <label>Content scale %<input type="number" value={layout.contentScalePercent} onChange={(e) => setLayout({ ...layout, contentScalePercent: Number(e.target.value) })} /></label>
          <label>Vertical offset<input type="number" value={layout.verticalOffset} onChange={(e) => setLayout({ ...layout, verticalOffset: Number(e.target.value) })} /></label>
          <label>Horizontal offset<input type="number" value={layout.horizontalOffset} onChange={(e) => setLayout({ ...layout, horizontalOffset: Number(e.target.value) })} /></label>
        </form>
      </Modal>

      <Modal open={Boolean(previewUrl)} title="Letterhead Preview" onClose={() => setPreviewUrl("")} width="900px">
        {previewUrl && <iframe title="letterhead-preview" src={previewUrl} className="preview-frame" />}
      </Modal>
    </section>
  );
}
