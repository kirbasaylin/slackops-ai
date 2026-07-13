import path from "node:path";
import { fileURLToPath } from "node:url";
import fs from "node:fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..", "..");
loadLocalEnv(path.join(rootDir, ".env"));

export const config = {
  rootDir,
  dataDir: path.join(rootDir, "data"),
  documentsDir: path.join(rootDir, "data", "documents"),
  slackHistoryFile: path.join(rootDir, "data", "slack", "engineering-channel.json"),
  vectorStoreFile: path.join(rootDir, "data", "vector-store.json"),
  openaiApiKey: process.env.OPENAI_API_KEY || "",
  openaiModel: process.env.OPENAI_MODEL || "gpt-4o-mini",
  backendPort: Number(process.env.BACKEND_PORT || 8787)
};

function loadLocalEnv(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const [key, ...valueParts] = trimmed.split("=");
    if (!process.env[key]) process.env[key] = valueParts.join("=").replace(/^["']|["']$/g, "");
  }
}
