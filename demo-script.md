# SlackOps AI Demo Script

## 60-second pitch

SlackOps AI is an autonomous engineering teammate that lives in Slack. It searches engineering knowledge, understands recent conversations, identifies blockers, and turns ambiguous coordination issues into concrete next steps.

## Demo flow

1. Ask in Slack:

   `Why is the motor controller failing?`

   Expected result: SlackOps AI shows `Agent Activity`, calls `search_documents()`, retrieves AeroTech Robotics docs, cites the motor controller failure analysis, TR-88, and firmware v2.3 changelog, then explains the CSB-11 debounce mismatch with confidence.

2. Run:

   `/slackops summarize`

   Expected result: a Block Kit summary with visible MCP activity, tools called (`summarize_channel()`, `search_slack_history()`), decisions, unresolved questions, tasks, and deadlines for `#eng-platform`.

3. Run:

   `/slackops blockers`

   Expected result: a ranked blocker list showing MCP activity, Slack history evidence, firmware validation ownership as high severity, and suggested next steps.

4. Say:

   `We are blocked because nobody knows who owns the firmware validation task.`

   Expected result: SlackOps AI shows `search_slack_history()` and `create_task()` in Agent Activity, identifies Maya Chen and Elena Brooks as owner signals, drafts a workflow recommendation, and proposes a task.

## Judge highlights

- MCP server exposes reusable tools instead of burying logic inside a Slack handler.
- The UI visibly shows safe MCP execution traces: tools called, retrieved sources, and confidence score.
- RAG pipeline includes ingestion, chunking, embeddings, vector search, citations, and confidence scoring.
- Slack UX uses loading states, Block Kit sections, action buttons, citations, and confidence.
- The demo works with local deterministic embeddings and upgrades to OpenAI responses when an API key is present.

## Optional API-only demo

```bash
cp .env.example .env
npm install
npm run ingest
npm run dev
curl -X POST http://localhost:8787/api/ask \
  -H "Content-Type: application/json" \
  -d "{\"question\":\"Why is the motor controller failing?\"}"
```
