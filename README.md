# SlackOps AI

SlackOps AI is a production-quality Slack AI agent for engineering teams. It acts like an autonomous teammate inside Slack: it finds information, resolves blockers, summarizes discussions, and turns loose engineering coordination into concrete next actions.

Built for the Slack Agent Builder Challenge.

## 30-Second Judge Summary

SlackOps AI turns Slack into an active engineering operations teammate. It uses Slack Bolt and Block Kit for the Slack experience, MCP tools for agent actions, and a RAG backend for grounded answers with citations and confidence. In the demo, AeroTech Robotics engineers ask why a motor controller is failing, summarize a channel, detect blockers, and resolve an unclear firmware validation owner.

Every demo response shows a safe agent execution trace:

```text
Agent Activity:
✓ Understanding request
✓ Calling MCP tool: search_documents()
✓ Calling MCP tool: search_slack_history()
✓ Retrieving engineering evidence
✓ Generating recommendation
```

The trace intentionally shows tools called, retrieved sources, and confidence score without exposing chain-of-thought.

Judge-ready files:

- [FINAL_DEMO_FLOW.md](FINAL_DEMO_FLOW.md)
- [FINAL_JUDGE_CHECKLIST.md](FINAL_JUDGE_CHECKLIST.md)
- [architecture.png](architecture.png)
- [screenshots/](screenshots/)

## Problem Statement

Engineering teams lose hours every week searching across docs, Slack threads, test reports, and ownership history. The hardest blockers are often not technical facts alone. They are coordination gaps: "Who owns this?", "What changed?", "Which doc is authoritative?", and "What decision did we make last week?"

SlackOps AI brings retrieval, reasoning, and workflow automation directly into Slack so teams can stay in flow.

## Solution

SlackOps AI combines:

- Slack Bolt SDK for slash commands, message listeners, Block Kit responses, and interactive actions.
- Slack Agent Builder concepts: autonomous planning, tool use, conversational workflow handoffs, and contextual responses.
- MCP server integration with reusable tools: `search_documents`, `search_slack_history`, `create_task`, and `summarize_channel`.
- RAG architecture with document ingestion, chunking, embeddings, vector retrieval, citations, confidence scoring, and LLM response generation.
- Safe agent activity traces that make MCP execution visible to judges without revealing chain-of-thought.
- Mock AeroTech Robotics engineering data for a realistic hackathon demo.

## Architecture

![SlackOps AI architecture](architecture.png)

```text
Slack -> Slack Bolt App -> MCP Server -> Backend Services
                                 |         |
                                 |         +-- RAG pipeline + LLM
                                 |         +-- Slack conversation intelligence
                                 |         +-- task creation
                                 |
                                 +-- search_documents()
                                 +-- search_slack_history()
                                 +-- create_task()
                                 +-- summarize_channel()
```

## Repository Layout

```text
slackops-ai/
|-- backend/
|   `-- src/
|       |-- embeddings.js
|       |-- ingest.js
|       |-- rag.js
|       |-- slackIntel.js
|       `-- vectorStore.js
|-- mcp-server/
|   `-- src/index.js
|-- slack-app/
|   `-- src/
|       |-- app.js
|       |-- blockKit.js
|       `-- mcpClient.js
|-- data/
|   |-- documents/
|   |-- slack/
|   `-- vector-store.json
|-- scripts/
|   |-- dev.js
|   `-- make-architecture-png.py
|-- architecture.png
|-- architecture.svg
|-- demo-script.md
|-- package.json
`-- README.md
```

## Core Features

### 1. Engineering Knowledge Search Agent

Example questions:

- "Why is the motor controller failing?"
- "Where is the latest PCB design?"
- "What changed in firmware v2.3?"

SlackOps AI searches the AeroTech Robotics knowledge base, retrieves relevant chunks, generates a grounded answer, provides source citations, and explains confidence.

Visible demo proof: the Slack response shows `Agent Activity`, `Tools called`, retrieved source titles, and confidence.

### 2. Slack Conversation Intelligence

Commands:

```text
/slackops summarize
/slackops blockers
```

`summarize` extracts decisions, unresolved questions, assigned tasks, and deadlines. `blockers` identifies engineering blockers, likely owners, severity, and suggested next steps.

### 3. Autonomous Workflow Agent

When a user says:

```text
We are blocked because nobody knows who owns the firmware validation task.
```

SlackOps AI searches Slack history, identifies likely owner signals, proposes a message, and creates a draft task through the MCP `create_task` tool.

### 4. MCP Integration

The MCP server exposes:

- `search_documents(query, limit)`
- `answer_engineering_question(question)`
- `search_slack_history(query, channel, limit)`
- `create_task(title, owner, severity, source, due)`
- `summarize_channel(channel, lookback)`
- `identify_blockers(channel, lookback)`

The Slack app calls these MCP tools rather than coupling Slack handlers directly to backend logic.

## Setup

```bash
cd slackops-ai
cp .env.example .env
npm install
npm run ingest
npm run dev
```

`npm run dev` is the single-command local startup after dependencies are installed. It also indexes the mock AeroTech Robotics knowledge base before serving, starts the backend API at `http://localhost:8787`, starts the Slack Bolt app only when real Slack credentials are present, and prints a local curl command for the RAG demo.

For Slack Socket Mode, add real Slack credentials to `.env`:

```text
SLACK_BOT_TOKEN=your-slack-bot-token
SLACK_SIGNING_SECRET=your-slack-signing-secret
SLACK_APP_TOKEN=your-slack-app-token
OPENAI_API_KEY=optional
```

Without `OPENAI_API_KEY`, the app uses deterministic local embeddings and a grounded fallback answer generator. With `OPENAI_API_KEY`, answers are generated by the configured OpenAI model.

Useful development commands:

```bash
npm run ingest
npm run check
npm run dev:backend
npm run dev:slack
```

The MCP server is normally spawned by the Slack app over stdio. `npm run dev:mcp` is available for MCP inspector or debugger workflows.

## Slack App Configuration

Create a Slack app with:

- Bot Token Scopes: `app_mentions:read`, `chat:write`, `commands`, `channels:history`, `groups:history`, `im:history`, `mpim:history`
- Slash command: `/slackops`
- Socket Mode enabled
- Interactivity enabled
- Event subscriptions for message events and app mentions

## Screenshots

Devpost-ready placeholders are included. Replace them with real Slack screenshots after recording the connected workspace demo:

- [screenshots/question-answer.svg](screenshots/question-answer.svg)
- [screenshots/channel-summary.svg](screenshots/channel-summary.svg)
- [screenshots/blockers.svg](screenshots/blockers.svg)
- [screenshots/workflow-agent.svg](screenshots/workflow-agent.svg)

## Hackathon Submission Description

SlackOps AI is an AI teammate for engineering organizations, not another chatbot. It combines Slack-native interaction design, MCP tool calling, RAG over engineering knowledge, and autonomous workflow recommendations. The demo shows an AeroTech Robotics team resolving a real-feeling motor controller blocker by searching hardware docs, firmware changelogs, test reports, meeting notes, and Slack history.

## Impact

SlackOps AI saves engineering teams hours by:

- Finding authoritative documents without channel archaeology.
- Summarizing long technical discussions into decisions and open questions.
- Surfacing blockers before standup.
- Turning ambiguous ownership gaps into proposed tasks and owner messages.
- Keeping citations visible so engineers can trust and verify answers.

## Innovation

Most Slack bots answer a prompt. SlackOps AI behaves like a teammate: it retrieves context, uses tools, explains confidence, suggests next steps, and can initiate workflow actions through MCP. The architecture is ready to connect to Slack Real-Time Search, GitHub, Jira, Linear, Google Drive, Confluence, or internal MCP servers.
