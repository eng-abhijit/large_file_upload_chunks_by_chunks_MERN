import fs from "fs";

export default async function mergeChunks(fileId, fileName, totalChunks) {
  const finalPath = `../public/${fileName}`;
  const writeStream = fs.createWriteStream(finalPath);

  for (let i = 0; i < totalChunks; i++) {
    const chunkPath = `../public/temp/${fileId}_${i}`;
    const data = fs.readFileSync(chunkPath);
    writeStream.write(data);
    fs.unlinkSync(chunkPath);
  }

  writeStream.end();
}
