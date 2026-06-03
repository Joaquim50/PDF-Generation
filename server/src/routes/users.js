import bcrypt from "bcryptjs";
import { Router } from "express";
import db from "../config/db.js";
import { authRequired, roleRequired } from "../middleware/auth.js";

const router = Router();
router.use(authRequired, roleRequired("Admin"));

router.get("/", (_req, res) => {
  const rows = db.prepare("SELECT id, full_name, email, role, status, last_login, created_at, updated_at FROM users ORDER BY id DESC").all();
  res.json(rows.map((u) => ({
    id: u.id,
    fullName: u.full_name,
    email: u.email,
    role: u.role,
    status: u.status,
    lastLogin: u.last_login,
    createdAt: u.created_at,
    updatedAt: u.updated_at
  })));
});

router.post("/", (req, res) => {
  const { fullName, email, password, role, status } = req.body;
  if (!fullName || !email || !password) return res.status(400).json({ message: "Missing required fields" });

  const now = new Date().toISOString();
  const hash = bcrypt.hashSync(password, 10);
  try {
    const result = db.prepare(
      `INSERT INTO users (full_name, email, password_hash, role, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(fullName, email, hash, role || "Staff", status || "Active", now, now);
    res.status(201).json({ id: result.lastInsertRowid, message: "User created" });
  } catch {
    res.status(409).json({ message: "Email already exists" });
  }
});

router.put("/:id", (req, res) => {
  const { fullName, email, password, role, status } = req.body;
  const existing = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ message: "User not found" });

  const hash = password ? bcrypt.hashSync(password, 10) : existing.password_hash;
  try {
    db.prepare(
      `UPDATE users SET full_name = ?, email = ?, password_hash = ?, role = ?, status = ?, updated_at = ? WHERE id = ?`
    ).run(
      fullName || existing.full_name,
      email || existing.email,
      hash,
      role || existing.role,
      status || existing.status,
      new Date().toISOString(),
      req.params.id
    );
    res.json({ message: "User updated" });
  } catch {
    res.status(409).json({ message: "Email already exists" });
  }
});

router.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM users WHERE id = ?").run(req.params.id);
  res.json({ message: "User deleted" });
});

export default router;
