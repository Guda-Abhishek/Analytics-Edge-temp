import express from "express";
import multer from "multer";
import jwt from "jsonwebtoken";
import fs from "fs";
import path from "path";
import File from "../models/File.js";

const router = express.Router();

// ✅ store files on disk (not in memory)
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadDir),
  filename: (_, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});

const upload = multer({ storage });

router.post("/", upload.single("file"), async (req, res) => {
  try {
    const authHeader = req.headers["authorization"];
    if (!authHeader) return res.status(401).json({ error: "No token provided" });

    const token = authHeader.split(" ")[1];
    if (!token) return res.status(401).json({ error: "Malformed token" });

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || "change_this_secret_in_env");
    } catch {
      return res.status(403).json({ error: "Invalid or expired token" });
    }

    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const filePath = path.join(uploadDir, req.file.filename);

    const newFile = await File.create({
      userId: decoded.id,
      filename: req.file.filename,
      originalName: req.file.originalname,
      contentType: req.file.mimetype,
      size: req.file.size,
      path: filePath,
      uploadedAt: new Date()
    });

    res.json({
      message: "File uploaded successfully",
      file: {
        id: newFile._id,
        filename: newFile.filename,
        path: filePath,
        type: newFile.contentType,
        size: newFile.size
      }
    });
  } catch (e) {
    console.error("Upload error:", e);
    res.status(500).json({ error: e.message });
  }
});

export default router;
