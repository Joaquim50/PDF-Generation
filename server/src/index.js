import express from "express";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";
import "./config/db.js";
import { config } from "./config/env.js";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import settingsRoutes from "./routes/settings.js";
import letterheadRoutes from "./routes/letterheads.js";
import reportRoutes from "./routes/reports.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/letterheads", letterheadRoutes);
app.use("/api/reports", reportRoutes);
app.use("/files", express.static(path.join(config.paths.root, "uploads")));

app.use((err, _req, res, _next) => {
  if (err.message === "Invalid file type") {
    return res.status(400).json({ message: "Unsupported file type" });
  }
  return res.status(500).json({ message: "Server error", detail: err.message });
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../../client/dist")));
}

app.listen(config.port, () => {
  console.log(`Server running on http://localhost:${config.port}`);
});
