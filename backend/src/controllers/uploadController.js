import fs from "fs";
import path from "path";
import FileUpload from "../models/FileUpload.js";
import mergeChunks from "../utils/mergeChunks.js";

const TEMP_DIR = "../public/temp";
if (!fs.existsSync(TEMP_DIR)) fs.mkdirSync(TEMP_DIR, { recursive: true });

export const uploadChunk = async (req, res) => {
  const { fileId, chunkIndex, totalChunks, fileName } = req.body;
  const chunk = req.file;

  const chunkPath = `${TEMP_DIR}/${fileId}_${chunkIndex}`;
  fs.renameSync(chunk.path, chunkPath);

  let record = await FileUpload.findOne({ fileId });

  if (!record) {
    record = await FileUpload.create({
      fileId,
      fileName,
      totalChunks,
      uploadedChunks: [Number(chunkIndex)]
    });
  } else {
    if (!record.uploadedChunks.includes(Number(chunkIndex))) {
      record.uploadedChunks.push(Number(chunkIndex));
      await record.save();
    }
  }

  // If all chunks uploaded → merge
  if (record.uploadedChunks.length === Number(totalChunks)) {
    await mergeChunks(fileId, fileName, totalChunks);
    record.completed = true;
    await record.save();
  }

  res.json({ message: "Chunk uploaded" });
};

export const getUploadedChunks = async (req, res) => {
  const { fileId } = req.params;
  const record = await FileUpload.findOne({ fileId });
  res.json(record ? record.uploadedChunks : []);
};
