# Final Demo Flow

This flow is optimized for a short hackathon judging window.

## Opening Pitch

SlackOps AI is an autonomous engineering teammate for Slack. It helps teams answer technical questions, summarize decisions, detect blockers, and turn messy ownership gaps into concrete workflow actions.

The important part: it is not just a chatbot. The Slack agent calls MCP tools backed by a RAG system and Slack conversation intelligence.

## Setup

```bash
cd slackops-ai
cp .env.example .env
npm install
npm run ingest
npm run dev
```

Expected startup:

```text
SlackOps AI dev startup
1. Indexing mock engineering knowledge...
Indexed 11 document chunks into data/vector-store.json
2. Starting backend API...
Backend ready: http://localhost:8787
3. Slack credentials not configured. Skipping Slack Socket Mode.
Local demo is running.
```

If Slack credentials are present in `.env`, the same command also starts the Slack Bolt app.

## Demo 1: Engineering Knowledge Search

Prompt:

```text
Why is the motor controller failing?
```

Expected answer:

- Explains the CSB-11 current-sense settling issue.
- Mentions firmware v2.3 debounce behavior.
- Cites the failure analysis, test report, and firmware changelog.
- Shows confidence.

API fallback:

```bash
curl -X POST http://localhost:8787/api/ask \
  -H "Content-Type: application/json" \
  -d "{\"question\":\"Why is the motor controller failing?\"}"
```

Judge point:

> This demonstrates RAG: ingestion, embeddings, vector retrieval, grounded generation, citations, and confidence.

## Demo 2: Channel Summary

Slack command:

```text
/slackops summarize
```

Expected result:

- Decisions made.
- Unresolved questions.
- Assigned tasks.
- Deadlines.

Judge point:

> This turns noisy engineering discussion into structured operational memory.

## Demo 3: Blocker Detection

Slack command:

```text
/slackops blockers
```

Expected result:

- Firmware validation ownership appears as a high-severity blocker.
- Owners are inferred from Slack history.
- Suggested next steps are shown.

Judge point:

> This is proactive engineering operations, not passive Q&A.

## Demo 4: Autonomous Workflow Agent

Slack message:

```text
We are blocked because nobody knows who owns the firmware validation task.
```

Expected result:

- SlackOps AI searches conversation history.
- Identifies Maya Chen and Elena Brooks as ownership signals.
- Proposes a task.
- Shows buttons for owner message and task approval.

Judge point:

> The agent moves from context retrieval to workflow action.

## What To Show On Devpost

Use these assets:

- `architecture.png`
- `screenshots/question-answer.svg`
- `screenshots/channel-summary.svg`
- `screenshots/blockers.svg`
- `screenshots/workflow-agent.svg`

Suggested Devpost tagline:

> SlackOps AI is an autonomous engineering teammate for Slack that uses MCP tools and RAG to find answers, summarize decisions, detect blockers, and propose workflow actions.

Suggested "What it does":

> SlackOps AI lives in Slack and helps engineering teams recover context fast. It answers questions from connected engineering knowledge, summarizes channel discussions into decisions and tasks, identifies blockers and likely owners, and proposes next workflow actions. The MVP uses Slack Bolt, Block Kit, MCP tools, a RAG backend, mock AeroTech Robotics data, and optional OpenAI generation.

Suggested "Built with":

```text
Slack Bolt SDK, Block Kit, MCP, Node.js, Express, OpenAI API, RAG, vector search
```

## Backup Plan

If Slack credentials are not available during judging:

1. Run `npm run dev`.
2. Show the architecture diagram.
3. Run the API fallback curl for knowledge search.
4. Explain that Slack handlers call the same MCP tools demonstrated locally.
5. Show the screenshot placeholders as the intended Slack UX.
