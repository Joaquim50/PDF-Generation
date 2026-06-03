import { useRef, useState } from "react";
import Button from "./Button";

export default function UploadDropzone({
  label,
  helper,
  accept,
  file,
  onChange,
  className = ""
}) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) onChange(dropped);
  };

  return (
    <div
      className={`dropzone ${dragOver ? "drag-over" : ""} ${className}`.trim()}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
    >
      <input
        ref={inputRef}
        className="hidden-input"
        type="file"
        accept={accept}
        onChange={(e) => onChange(e.target.files?.[0] || null)}
      />
      <p className="dropzone-label">{label}</p>
      <p className="dropzone-helper">{helper}</p>
      <div className="dropzone-actions">
        <Button variant="secondary" onClick={() => inputRef.current?.click()}>Choose File</Button>
        {file && <span className="file-chip">{file.name}</span>}
      </div>
    </div>
  );
}
