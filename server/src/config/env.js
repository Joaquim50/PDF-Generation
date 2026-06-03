import path from "node:path";
import fs from "node:fs";
import dotenv from "dotenv";

dotenv.config();

const rootDir = path.resolve(process.cwd());

export const config = {
  port: Number(process.env.PORT || 5000),
  jwtSecret: process.env.JWT_SECRET || "dev-secret",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1d",
  pdfLayout: {
    headerHeight: Number(process.env.PDF_HEADER_HEIGHT || 120),
    footerHeight: Number(process.env.PDF_FOOTER_HEIGHT || 80),
    leftMargin: Number(process.env.PDF_LEFT_MARGIN || 35),
    rightMargin: Number(process.env.PDF_RIGHT_MARGIN || 35),
    contentScalePercent: Number(process.env.PDF_CONTENT_SCALE_PERCENT || 100),
    verticalOffset: Number(process.env.PDF_VERTICAL_OFFSET || 0),
    horizontalOffset: Number(process.env.PDF_HORIZONTAL_OFFSET || 0)
  },
  paths: {
    root: rootDir,
    dataDir: path.join(rootDir, "data"),
    dbFile: path.join(rootDir, "data", "app.db"),
    uploadDir: path.join(rootDir, "uploads"),
    letterheadsDir: path.join(rootDir, "uploads", "letterheads"),
    reportsDir: path.join(rootDir, "uploads", "reports"),
    finalDir: path.join(rootDir, "uploads", "final")
  }
};

for (const dir of [
  config.paths.dataDir,
  config.paths.uploadDir,
  config.paths.letterheadsDir,
  config.paths.reportsDir,
  config.paths.finalDir
]) {
  fs.mkdirSync(dir, { recursive: true });
}
