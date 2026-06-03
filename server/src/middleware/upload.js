import path from "node:path";
import { v4 as uuidv4 } from "uuid";
import multer from "multer";
import { config } from "../config/env.js";

function createStorage(targetDir) {
  return multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, targetDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `${Date.now()}-${uuidv4()}${ext}`);
    }
  });
}

function typeFilter(allowed) {
  return (_req, file, cb) => {
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type"));
    }
  };
}

export const uploadLetterhead = multer({
  storage: createStorage(config.paths.letterheadsDir),
  fileFilter: typeFilter([
    "application/pdf",
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/webp"
  ]),
  limits: { fileSize: 20 * 1024 * 1024 }
});

export const uploadReport = multer({
  storage: createStorage(config.paths.reportsDir),
  fileFilter: typeFilter(["application/pdf"]),
  limits: { fileSize: 40 * 1024 * 1024 }
});
