import { Router } from "express";
import db from "../config/db.js";
import { authRequired, roleRequired } from "../middleware/auth.js";
import { uploadLetterhead } from "../middleware/upload.js";

const router = Router();
router.use(authRequired);

function normalizeLayout(input = {}) {
  return {
    headerHeight: Number(input.headerHeight ?? 120),
    footerHeight: Number(input.footerHeight ?? 80),
    leftMargin: Number(input.leftMargin ?? 35),
    rightMargin: Number(input.rightMargin ?? 35),
    contentScalePercent: Number(input.contentScalePercent ?? 100),
    verticalOffset: Number(input.verticalOffset ?? 0),
    horizontalOffset: Number(input.horizontalOffset ?? 0)
  };
}

router.get("/", (_req, res) => {
  const rows = db.prepare(
    `SELECT id, name, file_name, mime_type, is_default, created_at,
            header_height, footer_height, left_margin, right_margin,
            content_scale_percent, vertical_offset, horizontal_offset
     FROM letterheads ORDER BY id DESC`
  ).all();

  res.json(rows.map((r) => ({
    id: r.id,
    name: r.name,
    fileName: r.file_name,
    mimeType: r.mime_type,
    isDefault: Boolean(r.is_default),
    createdAt: r.created_at,
    previewUrl: `/files/letterheads/${r.file_name}`,
    layout: {
      headerHeight: r.header_height,
      footerHeight: r.footer_height,
      leftMargin: r.left_margin,
      rightMargin: r.right_margin,
      contentScalePercent: r.content_scale_percent,
      verticalOffset: r.vertical_offset,
      horizontalOffset: r.horizontal_offset
    }
  })));
});

router.post("/", roleRequired("Admin"), uploadLetterhead.single("letterhead"), (req, res) => {
  if (!req.file) return res.status(400).json({ message: "File is required" });
  const name = req.body.name || req.file.originalname;
  const now = new Date().toISOString();
  const setAsDefault = `${req.body.setAsDefault || "false"}` === "true";
  const layout = normalizeLayout(req.body);

  const tx = db.transaction(() => {
    if (setAsDefault) {
      db.prepare("UPDATE letterheads SET is_default = 0").run();
    }

    return db.prepare(
      `INSERT INTO letterheads (
        name, file_name, mime_type,
        header_height, footer_height, left_margin, right_margin,
        content_scale_percent, vertical_offset, horizontal_offset,
        created_by, created_at, is_default
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      name,
      req.file.filename,
      req.file.mimetype,
      layout.headerHeight,
      layout.footerHeight,
      layout.leftMargin,
      layout.rightMargin,
      layout.contentScalePercent,
      layout.verticalOffset,
      layout.horizontalOffset,
      req.user.id,
      now,
      setAsDefault ? 1 : 0
    );
  });

  const result = tx();
  res.status(201).json({ id: result.lastInsertRowid, message: "Letterhead uploaded" });
});

router.patch("/:id/layout", roleRequired("Admin"), (req, res) => {
  const exists = db.prepare("SELECT id FROM letterheads WHERE id = ?").get(req.params.id);
  if (!exists) return res.status(404).json({ message: "Letterhead not found" });

  const layout = normalizeLayout(req.body);
  db.prepare(
    `UPDATE letterheads
     SET header_height = ?, footer_height = ?, left_margin = ?, right_margin = ?,
         content_scale_percent = ?, vertical_offset = ?, horizontal_offset = ?
     WHERE id = ?`
  ).run(
    layout.headerHeight,
    layout.footerHeight,
    layout.leftMargin,
    layout.rightMargin,
    layout.contentScalePercent,
    layout.verticalOffset,
    layout.horizontalOffset,
    req.params.id
  );

  res.json({ message: "Letterhead layout updated" });
});

router.patch("/:id/default", roleRequired("Admin"), (req, res) => {
  const exists = db.prepare("SELECT id FROM letterheads WHERE id = ?").get(req.params.id);
  if (!exists) return res.status(404).json({ message: "Letterhead not found" });

  const tx = db.transaction((id) => {
    db.prepare("UPDATE letterheads SET is_default = 0").run();
    db.prepare("UPDATE letterheads SET is_default = 1 WHERE id = ?").run(id);
  });
  tx(req.params.id);

  res.json({ message: "Default letterhead updated" });
});

router.delete("/:id", roleRequired("Admin"), (req, res) => {
  db.prepare("DELETE FROM letterheads WHERE id = ?").run(req.params.id);
  res.json({ message: "Letterhead deleted" });
});

export default router;
