import { generateAnswer } from "./llm.js";
import { searchDocuments } from "./vectorStore.js";

export async function answerEngineeringQuestion(question) {
  const safeQuestion = question || "What engineering context needs attention?";
  const matches = await searchDocuments(safeQuestion, 5);
  const confidence = calculateConfidence(matches);
  const answer = await generateAnswer({ question: safeQuestion, contexts: matches });

  return {
    question: safeQuestion,
    answer,
    confidence,
    agentActivity: [
      "Understanding request",
      "Calling MCP tool: search_documents()",
      "Retrieving engineering evidence",
      "Generating recommendation"
    ],
    toolsCalled: ["search_documents()"],
    citations: matches.slice(0, 4).map((match, index) => ({
      id: index + 1,
      title: match.title || "Untitled engineering source",
      source: match.source || "unknown source",
      score: Number((match.score || 0).toFixed(3)),
      excerpt: (match.text || "No excerpt available.").replace(/\s+/g, " ").slice(0, 240)
    }))
  };
}

function calculateConfidence(matches) {
  const topScore = matches[0]?.score || 0;
  if (topScore > 0.42) return "high";
  if (topScore > 0.24) return "medium";
  return "low";
}
