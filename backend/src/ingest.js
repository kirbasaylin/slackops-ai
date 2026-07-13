import { persistVectorStore } from "./vectorStore.js";

const store = await persistVectorStore();
console.log(`Indexed ${store.length} document chunks into data/vector-store.json`);
