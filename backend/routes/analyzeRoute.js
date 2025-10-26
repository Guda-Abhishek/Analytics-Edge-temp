import express from "express";
import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const router = express.Router();
const PY = process.env.PYTHON || "python";

router.use(express.json());

router.post("/", (req, res) => {
  try {
    const { filePath } = req.body;
    if (!filePath) return res.status(400).json({ error: "Missing filePath" });

    const absPath = path.isAbsolute(filePath)
      ? filePath
      : path.join(process.cwd(), "uploads", path.basename(filePath));

    if (!fs.existsSync(absPath))
      return res.status(400).json({ error: `File not found at: ${absPath}` });

    const script = path.join(process.cwd(), "python", "processor.py");
    const py = spawn(PY, [script, "analyze", absPath]);

    let out = "";
    let err = "";

    py.stdout.on("data", (d) => (out += d.toString()));
    py.stderr.on("data", (d) => (err += d.toString()));

    py.on("close", () => {
      if (err) console.error("Python Error:", err);
      res.json({ output: out.trim(), pythonError: err.trim() });
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
