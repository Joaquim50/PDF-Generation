import fs from "node:fs/promises";
import path from "node:path";
import { Router } from "express";
import db from "../config/db.js";
import { config } from "../config/env.js";
import { authRequired } from "../middleware/auth.js";
import { uploadReport } from "../middleware/upload.js";
import { mergeReportWithLetterhead } from "../services/pdfService.js";

const router = Router();
router.use(authRequired);

router.post("/process", uploadReport.single("report"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "Report PDF is required" });

    const selectedLetterheadId = req.body.letterheadId;
    const letterhead = selectedLetterheadId
      ? db.prepare("SELECT * FROM letterheads WHERE id = ?").get(selectedLetterheadId)
      : db.prepare("SELECT * FROM letterheads WHERE is_default = 1 LIMIT 1").get();

    if (!letterhead) return res.status(400).json({ message: "No default letterhead found. Please set one in Settings." });

    const reportPath = path.join(config.paths.reportsDir, req.file.filename);
    const letterheadPath = path.join(config.paths.letterheadsDir, letterhead.file_name);

    const { outName, pageCount } = await mergeReportWithLetterhead({
      reportPath,
      letterheadPath,
      letterheadMimeType: letterhead.mime_type,
      layoutSettings: {
        headerHeight: letterhead.header_height,
        footerHeight: letterhead.footer_height,
        leftMargin: letterhead.left_margin,
        rightMargin: letterhead.right_margin,
        contentScalePercent: letterhead.content_scale_percent,
        verticalOffset: letterhead.vertical_offset,
        horizontalOffset: letterhead.horizontal_offset
      },
      originalName: req.file.originalname
    });

    const now = new Date().toISOString();
    const result = db.prepare(
      `INSERT INTO processed_files (original_name, source_file_name, final_file_name, letterhead_id, processed_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(req.file.originalname, req.file.filename, outName, letterhead.id, req.user.id, now);

    res.json({
      message: "Report generated successfully",
      report: {
        id: result.lastInsertRowid,
        originalName: req.file.originalname,
        finalFileName: outName,
        createdAt: now,
        createdBy: req.user.name,
        letterheadName: letterhead.name,
        pageCount,
        previewUrl: `/files/final/${outName}`,
        downloadUrl: `/api/reports/download/${encodeURIComponent(outName)}`
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to process PDF", detail: error.message });
  }
});

router.get("/history", (_req, res) => {
  const rows = db.prepare(
    `SELECT p.id, p.original_name, p.final_file_name, p.created_at,
            COALESCE(u.full_name, 'Unknown User') AS created_by,
            l.name AS letterhead_name
     FROM processed_files p
     LEFT JOIN users u ON p.processed_by = u.id
     LEFT JOIN letterheads l ON p.letterhead_id = l.id
     ORDER BY p.id DESC`
  ).all();

  res.json(rows.map((row) => ({
    id: row.id,
    originalName: row.original_name,
    finalFileName: row.final_file_name,
    createdAt: row.created_at,
    createdBy: row.created_by,
    letterheadName: row.letterhead_name,
    previewUrl: `/files/final/${row.final_file_name}`,
    downloadUrl: `/api/reports/download/${encodeURIComponent(row.final_file_name)}`
  })));
});

router.delete("/:id", async (req, res) => {
  const record = db.prepare("SELECT id, final_file_name FROM processed_files WHERE id = ?").get(req.params.id);
  if (!record) return res.status(404).json({ message: "Report not found" });

  db.prepare("DELETE FROM processed_files WHERE id = ?").run(req.params.id);

  const filePath = path.join(config.paths.finalDir, record.final_file_name);
  await fs.unlink(filePath).catch(() => {});

  res.json({ message: "Report deleted" });
});

router.get("/download/:fileName", (req, res) => {
  const fileName = req.params.fileName;
  const safePath = path.join(config.paths.finalDir, fileName);
  return res.download(safePath, fileName);
});

export default router;
