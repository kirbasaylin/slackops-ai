import express from "express";
import { config } from "./config.js";
import {
  blockerActivity,
  confidenceFromEvidence,
  evidenceFromBlockers,
  ownerActivity,
  summaryActivity,
  taskActivity
} from "./agentMetadata.js";
import { answerEngineeringQuestion } from "./rag.js";
import { searchDocuments } from "./vectorStore.js";
import { createTask, listTasks } from "./tasks.js";
import { getSlackEvidence, identifyBlockers, searchSlackHistory, summarizeChannel } from "./slackIntel.js";

const app = express();
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "slackops-backend" });
});

app.post("/api/ask", async (req, res, next) => {
  try {
    res.json(await answerEngineeringQuestion(req.body.question));
  } catch (error) {
    next(error);
  }
});

app.post("/api/search-documents", async (req, res, next) => {
  try {
    res.json({ results: await searchDocuments(req.body.query, req.body.limit || 5) });
  } catch (error) {
    next(error);
  }
});

app.post("/api/search-slack", async (req, res, next) => {
  try {
    const body = req.body || {};
    const results = await searchSlackHistory(body.query, body);
    const evidence = results.map(toEvidence);
    res.json({
      results,
      agentActivity: ownerActivity,
      toolsCalled: ["search_slack_history()"],
      confidence: confidenceFromEvidence(evidence),
      evidence
    });
  } catch (error) {
    next(error);
  }
});

app.post("/api/summarize-channel", async (req, res, next) => {
  try {
    const body = req.body || {};
    const summary = await summarizeChannel(body);
    const evidence = await getSlackEvidence({
      channel: body.channel || "eng-platform",
      lookback: body.lookback || 80,
      limit: 6
    });
    res.json({
      ...summary,
      agentActivity: summaryActivity,
      toolsCalled: ["summarize_channel()", "search_slack_history()"],
      confidence: confidenceFromEvidence(evidence),
      evidence
    });
  } catch (error) {
    next(error);
  }
});

app.post("/api/blockers", async (req, res, next) => {
  try {
    const blockers = await identifyBlockers(req.body || {});
    const evidence = evidenceFromBlockers(blockers);
    res.json({
      blockers,
      agentActivity: blockerActivity,
      toolsCalled: ["search_slack_history()", "identify_blockers()"],
      confidence: confidenceFromEvidence(evidence, blockers.some((blocker) => blocker.severity === "high") ? "high" : "medium"),
      evidence
    });
  } catch (error) {
    next(error);
  }
});

app.post("/api/tasks", async (req, res, next) => {
  try {
    const body = req.body || {};
    const task = createTask(body);
    const evidence = await getSlackEvidence({
      channel: body.channel || "eng-platform",
      query: `${body.title || ""} ${body.owner || ""}`.trim(),
      limit: 6
    });
    res.json({
      ...task,
      agentActivity: taskActivity,
      toolsCalled: ["search_slack_history()", "create_task()"],
      confidence: confidenceFromEvidence(evidence),
      evidence
    });
  } catch (error) {
    next(error);
  }
});

app.get("/api/tasks", (_req, res) => {
  res.json({ tasks: listTasks() });
});

app.get("/", (_req, res) => {
  res.type("html").send(`
    <main style="font-family:Inter,Segoe UI,sans-serif;max-width:1040px;margin:48px auto;line-height:1.5;color:#1d1c1d">
      <h1>SlackOps AI Demo Console</h1>
      <p>Backend is running. This console highlights the safe agent execution trace judges should see in Slack and API responses.</p>
      <section style="border:1px solid #ddd;border-radius:8px;padding:24px;margin:24px 0;background:#fff">
        <h2>Sample request</h2>
        <p><strong>Why is the motor controller failing?</strong></p>
        <h3>Agent Activity</h3>
        <ul style="list-style:none;padding-left:0">
          <li>✓ Understanding request</li>
          <li>✓ Calling MCP tool: search_documents()</li>
          <li>✓ Retrieving engineering evidence</li>
          <li>✓ Generating recommendation</li>
        </ul>
        <p><strong>Tools called:</strong> <code>search_documents()</code></p>
        <p><strong>Retrieved sources:</strong> Motor Controller Failure Analysis, Test Report TR-88, Firmware v2.3 Changelog</p>
        <p><strong>Confidence score:</strong> high</p>
      </section>
      <p>Try the live endpoint:</p>
      <pre style="background:#f6f6f6;padding:16px;border-radius:8px;overflow:auto">curl -X POST http://localhost:${config.backendPort}/api/ask -H "Content-Type: application/json" -d "{\\"question\\":\\"Why is the motor controller failing?\\"}"</pre>
      <p>This service powers the Slack Bolt app and the MCP server tools.</p>
    </main>
  `);
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: error.message });
});

app.listen(config.backendPort, () => {
  console.log(`SlackOps backend listening on http://localhost:${config.backendPort}`);
});

function toEvidence(message) {
  return {
    channel: message.channel,
    ts: message.ts,
    user: message.user,
    text: message.text
  };
}
