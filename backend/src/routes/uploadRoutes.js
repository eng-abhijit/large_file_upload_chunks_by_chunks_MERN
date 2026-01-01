import express from "express";
import multer from "multer";
import { uploadChunk, getUploadedChunks } from "../controllers/uploadController.js";

const upload = multer({ dest: "public/temp" });
const router = express.Router();

router.post("/upload", upload.single("chunk"), uploadChunk);
router.get("/uploaded/:fileId", getUploadedChunks);

export default router;
