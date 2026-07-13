import { config } from "./config.js";

let openaiClientPromise;

export async function generateAnswer({ question, contexts }) {
  const openai = await getOpenAIClient();
  if (openai) {
    const contextText = contexts
      .map((ctx, index) => `[${index + 1}] ${ctx.title} (${ctx.source})\n${ctx.text}`)
      .join("\n\n");

    const completion = await openai.chat.completions.create({
      model: config.openaiModel,
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            "You are SlackOps AI, a concise autonomous engineering teammate. Answer from provided sources, cite source numbers, and call out uncertainty."
        },
        {
          role: "user",
          content: `Question: ${question}\n\nSources:\n${contextText}`
        }
      ]
    });

    return completion.choices[0]?.message?.content?.trim() || fallbackAnswer(question, contexts);
  }

  return fallbackAnswer(question, contexts);
}

async function getOpenAIClient() {
  if (!config.openaiApiKey) return null;
  if (!openaiClientPromise) {
    openaiClientPromise = import("openai")
      .then(({ default: OpenAI }) => new OpenAI({ apiKey: config.openaiApiKey }))
      .catch((error) => {
        console.warn(`OpenAI SDK unavailable, using local fallback: ${error.message}`);
        return null;
      });
  }
  return openaiClientPromise;
}

function fallbackAnswer(question, contexts) {
  const best = contexts[0];
  if (!best) {
    return `I could not find a strong match for "${question}" in the AeroTech Robotics knowledge base.`;
  }

  const evidence = contexts
    .slice(0, 3)
    .map((ctx, index) => `${index + 1}. ${ctx.title}: ${summarizeText(ctx.text)}`)
    .join("\n");

  return [
    `Based on the strongest matching AeroTech Robotics sources, the likely answer is: ${summarizeText(best.text)}`,
    "",
    "Evidence:",
    evidence,
    "",
    "I would validate this with the owner listed in the cited source before making a production change."
  ].join("\n");
}

function summarizeText(text) {
  return text
    .replace(/^#+\s*/gm, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 420);
}
