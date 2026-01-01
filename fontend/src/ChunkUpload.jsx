import { useState, useEffect, useRef } from "react";
import axios from "axios";

const CHUNK_SIZE = 0.5 * 1024 * 1024; 

export default function ChunkUpload() {
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const currentChunkRef = useRef(0);

  const handleFileSelect = (e) => {
    setFile(e.target.files[0]);
    setProgress(0);
    setMessage("");
    setError("");
    currentChunkRef.current = 0;
  };

  const uploadFile = async () => {
    if (!file) return;

    setUploading(true);
    setError("");

    const fileId = `${file.name}-${file.size}`;
    const totalChunks = Math.ceil(file.size / CHUNK_SIZE);

    try {
      const res = await axios.get(
        `http://localhost:8000/api/v1/uploaded/${fileId}`
      );
      const uploadedChunks = res.data || [];
      currentChunkRef.current = uploadedChunks.length;

      for (
        let i = currentChunkRef.current;
        i < totalChunks;
        i++
      ) {
        if (!navigator.onLine) throw new Error("Network offline");

        const start = i * CHUNK_SIZE;
        const end = Math.min(start + CHUNK_SIZE, file.size);
        const chunk = file.slice(start, end);

        const formData = new FormData();
        formData.append("chunk", chunk);
        formData.append("chunkIndex", i);
        formData.append("totalChunks", totalChunks);
        formData.append("fileId", fileId);
        formData.append("fileName", file.name);

        await axios.post(
          "http://localhost:8000/api/v1/upload",
          formData,
          { timeout: 10000 }
        );

        currentChunkRef.current = i + 1;
        setProgress(
          Math.round(((i + 1) / totalChunks) * 100)
        );
      }

      setMessage(" Upload Completed Successfully");
      setUploading(false);
    } catch (err) {
      console.error(err);
      setUploading(false);
      setError("⚠ Network/server error. Waiting to resume...");
    }
  };

  useEffect(() => {
    const handleOnline = () => {
      if (file && !uploading && error) {
        uploadFile();
      }
    };

    window.addEventListener("online", handleOnline);
    return () =>
      window.removeEventListener("online", handleOnline);
  }, [file, uploading, error]);

  return (
    <>
      <input
        type="file"
        className="file-input"
        onChange={handleFileSelect}
        disabled={uploading}
      />

      <button
        className="upload-btn"
        onClick={uploadFile}
        disabled={!file || uploading}
      >
        {uploading ? "Uploading..." : "Upload"}
      </button>

      <div className="progress-container">
        <div
          className="progress-bar"
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      <div className="progress-text">{progress}%</div>

      {error && <div className="error-text">{error}</div>}
      {message && <div className="success-text">{message}</div>}
    </>
  );
}













// import { useState } from "react";
// import axios from "axios";

// const CHUNK_SIZE = 0.5 * 1024 * 1024; // 512KB

// export default function ChunkUpload() {
//   const [file, setFile] = useState(null);
//   const [progress, setProgress] = useState(0);
//   const [message, setMessage] = useState("");
//   const [uploading, setUploading] = useState(false);

//   const handleFileSelect = (e) => {
//     setFile(e.target.files[0]);
//     setProgress(0);
//     setMessage("");
//   };

//   const uploadFile = async () => {
//     if (!file) return alert("Please select a file");

//     setUploading(true);

//     const fileId = `${file.name}-${file.size}`;
//     const totalChunks = Math.ceil(file.size / CHUNK_SIZE);

//     // Get already uploaded chunks (resume support)
//     const res = await axios.get(
//       `http://localhost:8000/api/v1/uploaded/${fileId}`
//     );
//     const uploadedChunks = res.data || [];

//     for (let i = 0; i < totalChunks; i++) {
//       if (uploadedChunks.includes(i)) continue;

//       const start = i * CHUNK_SIZE;
//       const end = Math.min(start + CHUNK_SIZE, file.size);
//       const chunk = file.slice(start, end);

//       const formData = new FormData();
//       formData.append("chunk", chunk);
//       formData.append("chunkIndex", i);
//       formData.append("totalChunks", totalChunks);
//       formData.append("fileId", fileId);
//       formData.append("fileName", file.name);

//       await axios.post("http://localhost:8000/api/v1/upload", formData);

//       setProgress(Math.round(((i + 1) / totalChunks) * 100));
//     }

//     setUploading(false);
//     setMessage("✅ Upload Completed Successfully");
//   };

//   return (
//     <>
//       {/* File Select */}
//       <input
//         type="file"
//         className="file-input"
//         onChange={handleFileSelect}
//         disabled={uploading}
//       />

//       {/* Upload Button */}
//       <button
//         className="upload-btn"
//         onClick={uploadFile}
//         disabled={!file || uploading}
//       >
//         {uploading ? "Uploading..." : "Upload"}
//       </button>

//       {/* Progress Bar */}
//       <div className="progress-container">
//         <div
//           className="progress-bar"
//           style={{ width: `${progress}%` }}
//         ></div>
//       </div>

//       <div className="progress-text">{progress}%</div>

//       {message && <div className="success-text">{message}</div>}
//     </>
//   );
// }

