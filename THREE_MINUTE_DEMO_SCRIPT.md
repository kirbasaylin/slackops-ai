# SlackOps AI Final Recording Script

Target runtime: 2 minutes 50 seconds. The quoted text is your exact narration. Everything marked **Screen** is an action, not something to read aloud.

## Before Recording

- Start the app with `npm.cmd run dev` and keep the terminal running.
- Open Slack to `#falcon-x4-incident`.
- Open `data/documents/motor-controller-failure-analysis.md` in VS Code with the Explorer showing the other files in `data/documents/`.
- Open `architecture.png` full-screen in a browser tab.
- Open a direct message with SlackOps AI for the workflow segment.
- Set Slack and VS Code to 90 or 100 percent zoom.
- Enable Do Not Disturb and hide notifications, unrelated tabs, and credentials.

## 0:00-0:15 | Opening

**Screen:** Start in `#falcon-x4-incident`. Keep the channel name, description, and SlackOps AI app visible.

**Say:**

> Hi, I’m Aylin, and this is SlackOps AI. Engineering teams lose context across documents, test reports, and Slack threads. SlackOps AI turns that fragmented knowledge into an evidence-backed engineering teammate inside Slack.

## 0:15-0:48 | Engineering Question

**Screen:** Send this exact message:

```text
@SlackOps AI Why is the motor controller failing?
```

Pause briefly on the loading state. Open the reply thread and scroll slowly through Agent Activity, the answer, confidence, and citations.

**Say:**

> I’ll start with a real engineering question: why is the motor controller failing? Slack Bolt receives the mention and calls the MCP-backed engineering question tool. Retrieval identifies a mismatch between firmware v2.3’s two-millisecond debounce and the CSB-11 amplifier’s settling time. The response remains inspectable: we can see Agent Activity, `search_documents`, retrieved sources, confidence, and excerpts an engineer can verify.

**Point at:**

- `Calling MCP tool: search_documents()`
- `Confidence: high`
- Motor Controller Failure Analysis
- Test Report TR-88
- The citation excerpts and source paths

## 0:48-1:05 | Show the Actual Source Data

**Screen:** Switch to VS Code and open `data/documents/motor-controller-failure-analysis.md`. Keep the other engineering files visible in the Explorer. Point to **Root Cause**, then **Mitigation**.

**Say:**

> This is the actual source behind the answer. The demo contains six engineering documents. This report records the root cause: firmware reduced debounce from six milliseconds to two, while CSB-11 can require 3.4 milliseconds to settle. Startup chunks these files into eleven embedded records for retrieval.

**Point at:**

- The six files in `data/documents/`
- The 2 ms firmware debounce
- The 3.4 ms CSB-11 settling time
- The v2.3.1-rc2 mitigation

## 1:05-1:27 | Blocker Detection

**Screen:** Return to Slack and run:

```text
/slackops blockers
```

Hold on the high-severity validation ownership blocker.

**Say:**

> SlackOps AI also turns conversation history into operational intelligence. The blockers command identifies severity, owner signals, and recommended actions. Here it surfaces firmware validation ownership as a high-severity release blocker and shows the Slack evidence used.

**Point at:**

- `identify_blockers()` and `search_slack_history()`
- High severity
- Elena Brooks owner signal
- Suggested next step

## 1:27-1:47 | Channel Summary

**Screen:** Run:

```text
/slackops summarize
```

Scroll once through all four summary sections.

**Say:**

> The summary command converts the discussion into decisions, unresolved questions, assigned tasks, and deadlines. The team gets the release state in seconds while the MCP tools and evidence remain visible.

**Point at:**

- Decisions
- Unresolved Questions
- Assigned Tasks
- Deadlines

## 1:47-2:08 | Owner Identification

**Screen:** Send:

```text
@SlackOps AI Who owns firmware validation?
```

Open the thread and hold on the first supporting Slack citation.

**Say:**

> Ownership questions route differently. SlackOps AI calls `search_slack_history`, finds the message stating that Elena Brooks owns validation execution, and displays it as evidence. Elena owns the thermal validation work, while final release sign-off remains unresolved.

**Point at:**

- `search_slack_history()`
- Elena Brooks
- Maya Chen’s supporting message
- Confidence and Slack timestamp

## 2:08-2:27 | Workflow Proposal

**Screen:** Switch to the SlackOps AI direct message and send:

```text
We are blocked because firmware validation ownership is unclear.
```

Show the proposed task and buttons. Do not click the buttons during the main recording.

**Say:**

> In a direct message, the agent moves from retrieval to workflow action. It searches ownership history and calls `create_task` to produce a local proposal with an owner, severity, and due date. It remains proposed for human approval, not an external Jira or Linear task.

**Point at:**

- `search_slack_history()`
- `create_task()`
- Task proposed
- Owner, due date, and approval buttons

## 2:27-2:48 | Architecture

**Screen:** Switch to `architecture.png` full-screen. Move the cursor slowly across the black top path, then across the purple lower path.

**Say:**

> Across the primary path, Slack sends commands and mentions to Bolt. Bolt calls a dedicated MCP server with typed tools. The AI Engine routes intent and returns grounded answers with citations and confidence. The purple path supplies evidence: engineering documents and mock Slack history pass through chunking, local embeddings, hybrid retrieval, and optional OpenAI generation. A local fallback keeps the demo reliable without an API key.

**Move the cursor across:**

```text
Slack → Slack Bolt → MCP Server → AI Engine → Slack
```

Then:

```text
Knowledge Base → Vector Store → LLM → AI Engine
```

## 2:48-2:55 | Closing

**Screen:** Keep the architecture visible or return to the strongest Slack answer.

**Say:**

> SlackOps AI turns Slack from a passive conversation archive into a transparent, evidence-backed engineering teammate.

## Emergency Backup

If a Slack interaction fails, do not troubleshoot on camera. Switch to the matching prepared screenshot and continue the same narration:

- `screenshots/question-answer.svg`
- `screenshots/blockers.svg`
- `screenshots/channel-summary.svg`
- `screenshots/workflow-agent.svg`

If the whole Slack connection fails, keep `npm.cmd run dev` running and show the local API at `http://localhost:8787`, then use the architecture diagram and prepared screenshots.

## Final Delivery Notes

- Speak calmly at approximately 145 words per minute.
- Pause for one second after each Slack input so the viewer can read it.
- Never expose `.env`, tokens, terminal history, or personal notifications.
- Say “MCP-backed” clearly at least twice.
- Call the workflow output a “local task proposal.”
- Do not claim Slack Real-Time Search API usage.
- End before three minutes, even if that means shortening pauses.
