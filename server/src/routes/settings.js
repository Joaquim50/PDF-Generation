import { Router } from "express";
import db from "../config/db.js";
import { authRequired } from "../middleware/auth.js";

const router = Router();

router.get("/", authRequired, (_req, res) => {
  const row = db.prepare("SELECT app_name, timezone, default_role FROM settings WHERE id = 1").get();
  res.json({ appName: row.app_name, timezone: row.timezone, defaultRole: row.default_role });
});

router.put("/", authRequired, (req, res) => {
  const { appName, timezone, defaultRole } = req.body;
  db.prepare("UPDATE settings SET app_name = ?, timezone = ?, default_role = ? WHERE id = 1").run(
    appName || "PDF Report Manager",
    timezone || "Asia/Kolkata",
    defaultRole || "Staff"
  );
  res.json({ message: "Settings updated" });
});

export default router;
