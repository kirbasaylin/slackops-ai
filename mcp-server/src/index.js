import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { answerEngineeringQuestion } from "../../backend/src/rag.js";
import { searchDocuments } from "../../backend/src/vectorStore.js";
import { createTask } from "../../backend/src/tasks.js";
import { identifyBlockers, searchSlackHistory, summarizeChannel } from "../../backend/src/slackIntel.js";

const server = new McpServer({
  name: "slackops-ai-mcp",
  version: "0.1.0"
});

server.tool(
  "search_documents",
  "Search AeroTech Robotics engineering documents with the SlackOps RAG index.",
  {
    query: z.string(),
    limit: z.number().min(1).max(10).default(5)
  },
  async ({ query, limit }) => jsonToolResult({ results: await searchDocuments(query, limit) })
);

server.tool(
  "answer_engineering_question",
  "Answer an engineering question with citations, confidence, and RAG context.",
  {
    question: z.string()
  },
  async ({ question }) => jsonToolResult(await answerEngineeringQuestion(question))
);

server.tool(
  "search_slack_history",
  "Search realistic mock Slack engineering conversations.",
  {
    query: z.string(),
    channel: z.string().default("eng-platform"),
    limit: z.number().min(1).max(20).default(8)
  },
  async ({ query, channel, limit }) => jsonToolResult({ results: await searchSlackHistory(query, { channel, limit }) })
);

server.tool(
  "create_task",
  "Create a proposed engineering task from a blocker or workflow suggestion.",
  {
    title: z.string(),
    owner: z.string().default("unassigned"),
    severity: z.enum(["low", "medium", "high"]).default("medium"),
    source: z.string().default("SlackOps AI"),
    due: z.string().default("next business day")
  },
  async (input) => jsonToolResult(createTask(input))
);

server.tool(
  "summarize_channel",
  "Summarize decisions, unresolved questions, assigned work, and deadlines for a channel.",
  {
    channel: z.string().default("eng-platform"),
    lookback: z.number().min(10).max(200).default(80)
  },
  async (input) => jsonToolResult(await summarizeChannel(input))
);

server.tool(
  "identify_blockers",
  "Find engineering blockers, likely owners, severity, and next steps in Slack history.",
  {
    channel: z.string().default("eng-platform"),
    lookback: z.number().min(10).max(200).default(80)
  },
  async (input) => jsonToolResult({ blockers: await identifyBlockers(input) })
);

function jsonToolResult(data) {
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(data, null, 2)
      }
    ]
  };
}

const transport = new StdioServerTransport();
await server.connect(transport);
