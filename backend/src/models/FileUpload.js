import mongoose from "mongoose";

const fileUploadSchema = new mongoose.Schema({
  fileId: String,
  fileName: String,
  totalChunks: Number,
  uploadedChunks: [Number],
  completed: { type: Boolean, default: false }
});

export default mongoose.model("FileUpload", fileUploadSchema);
