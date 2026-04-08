/**
 * Advisor Proxy Route
 *
 * Forwards /api/advisor/* requests to the FastAPI Python microservice.
 * PII redaction middleware has already run by the time requests reach here.
 *
 * For file uploads (multipart/form-data) we use multer to buffer the file
 * in memory, then re-post it to FastAPI as a multipart stream.
 */

import { Router, Request, Response } from "express";
import axios, { AxiosError } from "axios";
import multer from "multer";
import FormData from "form-data";

const router = Router();
const PYTHON_BASE = process.env["PYTHON_SERVICE_URL"] ?? "http://localhost:8000";

// Buffer uploads in memory (max 20 MB) before forwarding to FastAPI
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
});

/** Helper: extract a readable error detail from an Axios error */
function axiosDetail(err: AxiosError | Error | unknown): { status: number; detail: unknown } {
  if (err instanceof AxiosError) {
    return {
      status: err.response?.status ?? 502,
      detail: err.response?.data ?? "Advisor service unavailable.",
    };
  }
  return { status: 502, detail: "Advisor service unavailable." };
}

// ── POST /api/advisor/chat ─────────────────────────────────────────────────
router.post("/chat", async (req: Request, res: Response) => {
  try {
    const { data } = await axios.post(
      `${PYTHON_BASE}/advisor/chat`,
      req.body,
      { headers: { "Content-Type": "application/json" }, timeout: 30_000 }
    );
    res.json(data);
  } catch (err) {
    const { status, detail } = axiosDetail(err);
    res.status(status).json({ detail });
  }
});

// ── POST /api/advisor/upload ───────────────────────────────────────────────
router.post(
  "/upload",
  upload.single("file"),
  async (req: Request, res: Response) => {
    if (!req.file) {
      res.status(400).json({ detail: "No file provided." });
      return;
    }

    try {
      // Re-build multipart form to forward to FastAPI
      const form = new FormData();
      form.append("file", req.file.buffer, {
        filename: req.file.originalname,
        contentType: req.file.mimetype,
      });

      const { data } = await axios.post(
        `${PYTHON_BASE}/advisor/upload`,
        form,
        { headers: form.getHeaders(), timeout: 60_000 }
      );
      res.json(data);
    } catch (err) {
      const { status, detail } = axiosDetail(err);
      res.status(status).json({ detail });
    }
  }
);

export default router;
