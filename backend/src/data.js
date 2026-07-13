import fs from "node:fs/promises";
import path from "node:path";
import { config } from "./config.js";

export async function loadDocuments() {
  const files = await fs.readdir(config.documentsDir);
  const markdownFiles = files.filter((file) => file.endsWith(".md"));
  const docs = [];

  for (const file of markdownFiles) {
    const fullPath = path.join(config.documentsDir, file);
    const content = await fs.readFile(fullPath, "utf8");
    const title = content.match(/^#\s+(.+)$/m)?.[1] || file.replace(/\.md$/, "");
    docs.push({
      id: file.replace(/\.md$/, ""),
      title,
      source: `data/documents/${file}`,
      content
    });
  }

  return docs;
}

export async function loadSlackHistory() {
  const raw = await fs.readFile(config.slackHistoryFile, "utf8");
  return JSON.parse(raw);
}

export function chunkDocument(document, maxChars = 900) {
  const paragraphs = document.content.split(/\n\s*\n/).filter(Boolean);
  const chunks = [];
  let current = "";

  for (const paragraph of paragraphs) {
    if ((current + "\n\n" + paragraph).length > maxChars && current) {
      chunks.push(current.trim());
      current = paragraph;
    } else {
      current = current ? `${current}\n\n${paragraph}` : paragraph;
    }
  }

  if (current.trim()) chunks.push(current.trim());

  return chunks.map((text, index) => ({
    id: `${document.id}#${index + 1}`,
    documentId: document.id,
    title: document.title,
    source: document.source,
    text
  }));
}
