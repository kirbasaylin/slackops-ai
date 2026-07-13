# SlackOps AI

## Project Title

SlackOps AI

## One-Line Tagline

An engineering operations teammate in Slack that uses MCP tools and grounded retrieval to find answers, surface blockers, summarize decisions, and propose the next action.

## Inspiration

Engineering knowledge rarely lives in one place. A failure analysis may be in a document, the latest validation result in a Slack thread, and the actual owner in a meeting note. The cost is not only search time. Teams repeat investigations, miss decisions, and let ownership gaps become release blockers.

We built SlackOps AI around a simple idea: the assistant should work where engineering coordination already happens, show the evidence behind its answer, and help move the conversation toward a concrete next step. It should feel like a transparent teammate, not a chatbot that produces an unexplained paragraph.

## What It Does

SlackOps AI supports four connected engineering workflows inside Slack:

1. **Grounded engineering Q&A.** An engineer can ask, "Why is the motor controller failing?" SlackOps AI retrieves relevant AeroTech Robotics documents, generates a grounded response, cites the source files and excerpts, and reports a confidence level based on retrieval strength.
2. **Blocker detection.** `/slackops blockers` analyzes recent mock engineering messages and returns blocker text, owner signals, severity, and a recommended next step.
3. **Channel intelligence.** `/slackops summarize` organizes the channel into decisions, unresolved questions, assigned tasks, and deadlines.
4. **Ownership and workflow action.** When someone says that firmware validation has no clear owner, SlackOps AI searches conversation history for ownership evidence and creates an in-memory task proposal with an owner, severity, source, due date, and `proposed` status.

Each experience uses Slack Block Kit and exposes a safe execution trace. Judges can see the activity stages, MCP tools called, retrieved sources or Slack evidence, and confidence. The trace reports observable execution metadata only. It does not expose private chain-of-thought.

## How We Built It

SlackOps AI is a Node.js workspace with three clean application boundaries:

- A Slack Bolt app handles `/slackops`, matching engineering messages, loading states, Block Kit responses, and interactive action acknowledgements.
- An MCP server exposes the agent capabilities as typed tools instead of placing business logic directly in Slack handlers.
- An Express backend contains document ingestion, deterministic embeddings, vector retrieval, optional OpenAI answer generation, Slack conversation analysis, and in-memory task proposals.

The demo knowledge base contains six realistic AeroTech Robotics artifacts: a motor controller failure analysis, a firmware changelog, a PCB design index, release-readiness meeting notes, a software architecture document, and test report TR-88. Ingestion chunks these files, generates 384-dimensional deterministic local embeddings, and persists the index to `data/vector-store.json`. Retrieval combines cosine similarity with lexical overlap.

The Q&A pipeline retrieves the strongest chunks, calculates confidence from the top retrieval score, and returns up to four citations with titles, local source paths, scores, and excerpts. If an OpenAI API key is configured, the retrieved context is sent to the configured model for concise grounded generation. Without a key, a deterministic local answer generator keeps the demo runnable and cited.

## How SlackOps AI Uses Slack

Slack is the operating surface, not a notification endpoint. The Bolt app provides:

- `/slackops summarize` for structured channel intelligence.
- `/slackops blockers` for proactive blocker analysis.
- A natural-language message listener for questions about failures, changes, locations, blockers, and owners.
- Threaded loading and result messages so the user sees progress without leaving the conversation.
- Block Kit sections, fields, context rows, confidence indicators, citations, evidence summaries, and action buttons.

The current MVP searches a realistic local Slack history fixture for `#eng-platform`. It does not use Slack Real-Time Search API. Live Slack operation uses Socket Mode when valid Slack credentials are present. Without those credentials, the backend and API fallback still run for a reliable judging demo.

## How the MCP Integration Works

The Slack app creates an MCP client over stdio and calls a dedicated MCP server. The server exposes six tools:

- `search_documents(query, limit)`
- `answer_engineering_question(question)`
- `search_slack_history(query, channel, limit)`
- `summarize_channel(channel, lookback)`
- `identify_blockers(channel, lookback)`
- `create_task(title, owner, severity, source, due)`

For an engineering question, the Slack handler calls `answer_engineering_question`, which invokes the RAG services and reports `search_documents()` in the safe activity metadata. For summaries and blockers, MCP tools analyze the configured mock channel history. For an ownership blocker, SlackOps AI searches that history and then calls `create_task` to produce a proposed task record.

This separation makes the agent capabilities reusable beyond a single Slack handler. It also makes tool use visible and testable. The release shape tests verify that blocker, summary, owner-search, and task APIs all return `agentActivity`, `toolsCalled`, `confidence`, and evidence tied to the Slack messages actually analyzed.

## Technical Architecture

```text
Slack user
   |
   v
Slack Bolt app + Block Kit
   |
   | MCP over stdio
   v
SlackOps MCP server
   |
   +--> RAG pipeline
   |      documents -> chunks -> local embeddings -> JSON vector index
   |      -> hybrid retrieval -> optional OpenAI or local generation
   |
   +--> Slack conversation intelligence
   |      mock #eng-platform history -> summary, blocker, owner evidence
   |
   +--> in-memory proposed task store
```

The repository includes `architecture.png`, a one-command development launcher, syntax checks, API response-shape tests, mock data, Slack screenshot placeholders, and an API-only fallback path.

## Challenges We Ran Into

The first challenge was making agent behavior visible without exposing chain-of-thought. We solved that with a constrained activity schema that reports request understanding, named tool calls, evidence retrieval, and recommendation generation. This gives users useful transparency while keeping internal reasoning private.

The second challenge was demo reliability. Slack and LLM credentials are not guaranteed in a judging environment, so startup detects missing credentials, skips Socket Mode cleanly, uses deterministic local embeddings, and falls back to grounded local answer generation. Empty searches and partial source metadata also return safe results instead of crashing.

The third challenge was consistency across workflows. Q&A initially exposed richer metadata than blocker and summary endpoints. We aligned the response shapes so every primary flow can show tools, evidence, confidence, and safe activity stages. Release tests now enforce those fields.

## Accomplishments We Are Proud Of

We built an end-to-end agent architecture rather than a scripted Slack response. The Slack app calls a real MCP server, the MCP server calls reusable backend capabilities, and the Q&A flow runs through an actual ingestion and retrieval pipeline.

We are also proud of the evidence-first UX. Engineering answers include citations and retrieval scores. Conversation workflows reference the exact mock Slack messages they analyzed. Confidence is visible, and the UI makes tool execution legible without pretending that the agent is infallible.

Finally, the demo remains useful with no external credentials. A judge can install, ingest, start, and exercise the backend locally, while a configured Slack workspace unlocks the complete Bolt and Block Kit experience.

## What We Learned

Trust improves when an agent shows what it did in operational terms. Tool names, source titles, message evidence, and confidence are more valuable than a mysterious "thinking" animation.

We also learned that workflow suggestions need precise product language. SlackOps AI creates a proposed task in its local store and acknowledges interactive actions. It does not claim that a Jira or Linear task was created. That distinction makes the demo more credible and gives the next integration a clear contract.

Finally, local deterministic retrieval is a strong hackathon foundation. It removes network variability while preserving the architecture needed to swap in managed embeddings, a persistent vector database, or production knowledge connectors later.

## What Is Next

The next step is to replace demo fixtures with permission-aware enterprise sources. The MCP boundary is designed to support production connectors for Slack search, GitHub, Jira, Linear, Google Drive, or Confluence without rewriting the Slack interaction layer.

We would also replace the JSON vector index and in-memory task list with managed persistent services, add workspace-level authorization and audit controls, and connect approved actions to a real task system. Those are future extensions. This submission demonstrates the working Slack, MCP, RAG, evidence, and workflow-proposal foundation today.
