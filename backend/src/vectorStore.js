import fs from "node:fs/promises";
import { config } from "./config.js";
import { chunkDocument, loadDocuments } from "./data.js";
import { cosineSimilarity, embedText, tokenize } from "./embeddings.js";

export async function buildVectorStore() {
  const docs = await loadDocuments();
  const chunks = docs.flatMap((doc) => chunkDocument(doc));
  return chunks.map((chunk) => ({
    ...chunk,
    embedding: embedText(`${chunk.title}\n${chunk.text}`)
  }));
}

export async function persistVectorStore() {
  const store = await buildVectorStore();
  await fs.writeFile(config.vectorStoreFile, JSON.stringify(store, null, 2));
  return store;
}

export async function loadVectorStore() {
  try {
    const raw = await fs.readFile(config.vectorStoreFile, "utf8");
    return JSON.parse(raw);
  } catch {
    return persistVectorStore();
  }
}

function keywordBoost(query, text) {
  const queryTokens = new Set(tokenize(query));
  const textTokens = new Set(tokenize(text));
  let overlap = 0;
  for (const token of queryTokens) {
    if (textTokens.has(token)) overlap += 1;
  }
  return overlap / Math.max(queryTokens.size, 1);
}

export async function searchDocuments(query, limit = 5) {
  if (!query) return [];
  const store = await loadVectorStore();
  const queryEmbedding = embedText(query);
  return store
    .map((chunk) => {
      const semantic = cosineSimilarity(queryEmbedding, chunk.embedding);
      const lexical = keywordBoost(query, `${chunk.title} ${chunk.text}`);
      const score = semantic * 0.72 + lexical * 0.28;
      return { ...chunk, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ embedding, ...result }) => result);
}
