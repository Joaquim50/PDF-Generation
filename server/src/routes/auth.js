import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { Router } from "express";
import db from "../config/db.js";
import { config } from "../config/env.js";

const router = Router();

router.post("/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = db
    .prepare("SELECT id, full_name, email, password_hash, role, status FROM users WHERE email = ?")
    .get(email);

  if (!user) return res.status(401).json({ message: "Invalid credentials" });
  if (user.status !== "Active") return res.status(403).json({ message: "User is inactive" });

  const ok = bcrypt.compareSync(password, user.password_hash);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });

  const now = new Date().toISOString();
  db.prepare("UPDATE users SET last_login = ?, updated_at = ? WHERE id = ?").run(now, now, user.id);

  const token = jwt.sign(
    { id: user.id, name: user.full_name, email: user.email, role: user.role },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );

  return res.json({
    token,
    user: {
      id: user.id,
      fullName: user.full_name,
      email: user.email,
      role: user.role,
      status: user.status
    }
  });
});

export default router;
