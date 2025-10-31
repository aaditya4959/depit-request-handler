import express from "express";
import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import dotenv from "dotenv";
import { Readable } from "stream";

dotenv.config();

const app = express();

export const s3 = new S3Client({
  region: process.env.AWS_BUCKET_REGION || "eu-north-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
  },
});

// Helper: Convert stream to string (needed for GetObjectCommand)
async function streamToString(stream: Readable): Promise<string>  {
  return await new Promise((resolve, reject) => {
    const chunks: Uint8Array[] = [];
    stream.on("data", (chunk) => chunks.push(chunk));
    stream.on("error", reject);
    stream.on("end", () => resolve(Buffer.concat(chunks).toString("utf-8")));
  });
}

app.get(/.*/, async (req, res) => {
  try {
    const host = req.hostname;
    const id = host.split(".")[0];
    const filePath = req.path === "/" ? "/index.html" : req.path; // default route

    console.log(`Request for: dist/${id}${filePath}`);

    const command = new GetObjectCommand({
      Bucket: "depit-1",
      Key: `dist/${id}${filePath}`,
    });

    const response = await s3.send(command);

    // response.Body is a Readable stream in Node.js
    const bodyContents = await streamToString(response.Body as Readable);

    const type = filePath.endsWith(".html")
      ? "text/html"
      : filePath.endsWith(".css")
      ? "text/css"
      : filePath.endsWith(".js")
      ? "application/javascript"
      : "text/plain";

    res.set("Content-Type", type);
    res.send(bodyContents);
  } catch (err: any) {
    console.error("Error fetching file:", err.message);
    res.status(404).send("File not found in S3");
  }
});

app.listen(3001, () => {
  console.log("Server running on port 3001 🚀");
});
