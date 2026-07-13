export function loadingBlocks(prompt) {
  return [
    header("SlackOps AI is investigating"),
    section(`Searching engineering docs, Slack history, and workflow context for:\n>${prompt}`),
    agentActivity([
      "Understanding request",
      "Preparing MCP tool calls",
      "Retrieving engineering evidence",
      "Generating recommendation"
    ]),
    context(["Status: showing safe agent execution trace"])
  ];
}

export function answerBlocks(result = {}) {
  const citations = Array.isArray(result.citations) ? result.citations : [];
  return [
    header("SlackOps AI Answer"),
    agentActivity(result.agentActivity || [
      "Understanding request",
      "Calling MCP tool: search_documents()",
      "Retrieving engineering evidence",
      "Generating recommendation"
    ]),
    toolSummary(result.toolsCalled || ["search_documents()"]),
    evidenceSummary(citations.map((citation) => citation.title || "Untitled engineering source")),
    section(result.answer || "I could not generate a grounded answer from the available evidence."),
    fields([
      `*Confidence:*\n${confidenceEmoji(result.confidence)} ${result.confidence || "low"}`,
      `*Sources used:*\n${citations.length}`
    ]),
    divider(),
    ...citations.flatMap((citation, index) => [
      section(`*${citation.id || index + 1}. ${citation.title || "Untitled engineering source"}*\n${citation.excerpt || "No excerpt available."}\n_${citation.source || "unknown source"} | score ${citation.score ?? 0}_`)
    ]),
    actions([
      button("Create follow-up task", "create_task_from_answer", "primary"),
      button("Search Slack history", "search_slack_from_answer")
    ])
  ];
}

export function summaryBlocks(summary) {
  const safeSummary = summary || {};
  return [
    header(`#${safeSummary.channel || "eng-platform"} Summary`),
    agentActivity([
      "Understanding request",
      "Calling MCP tool: summarize_channel()",
      "Calling MCP tool: search_slack_history()",
      "Retrieving channel evidence",
      "Generating recommendation"
    ]),
    toolSummary(["summarize_channel()", "search_slack_history()"]),
    evidenceSummary(["Mock Slack history: #eng-platform"]),
    fields([`*Confidence:*\n:large_yellow_circle: medium`, `*Evidence:*\nRecent channel messages`]),
    sectionList("Decisions", safeSummary.decisions),
    sectionList("Unresolved Questions", safeSummary.unresolvedQuestions),
    sectionList("Assigned Tasks", safeSummary.assignedTasks),
    sectionList("Deadlines", safeSummary.deadlines),
    actions([button("Create tasks from summary", "create_tasks_from_summary", "primary")])
  ];
}

export function blockerBlocks(blockers) {
  const safeBlockers = Array.isArray(blockers) ? blockers : [];
  const rows = safeBlockers.length
    ? safeBlockers.map((blocker) => `*${severityEmoji(blocker.severity)} ${(blocker.severity || "low").toUpperCase()}* ${blocker.blocker || "No blocker details available."}\nOwner signal: ${blocker.owner || "unknown"}\nNext: ${blocker.suggestedNextStep || "Confirm owner and next checkpoint in-thread."}`)
    : ["No major blockers found in the configured lookback window."];

  return [
    header("Engineering Blockers"),
    agentActivity([
      "Understanding request",
      "Calling MCP tool: identify_blockers()",
      "Calling MCP tool: search_slack_history()",
      "Retrieving blocker evidence",
      "Generating recommendation"
    ]),
    toolSummary(["identify_blockers()", "search_slack_history()"]),
    evidenceSummary(["Mock Slack history: #eng-platform", "Release readiness ownership thread"]),
    fields([`*Confidence:*\n:large_yellow_circle: medium`, `*Blockers found:*\n${safeBlockers.length}`]),
    ...rows.map(section),
    actions([
      button("Draft owner message", "draft_owner_message", "primary"),
      button("Create blocker task", "create_blocker_task")
    ])
  ];
}

export function workflowBlocks({ owner, task }) {
  const safeTask = task || {};
  return [
    header("Autonomous Workflow Recommendation"),
    agentActivity([
      "Understanding request",
      "Calling MCP tool: search_slack_history()",
      "Calling MCP tool: create_task()",
      "Retrieving ownership evidence",
      "Generating recommendation"
    ]),
    toolSummary(["search_slack_history()", "create_task()"]),
    evidenceSummary(["Mock Slack history: #eng-platform", "Firmware validation ownership thread"]),
    fields([`*Confidence:*\n:large_yellow_circle: medium`, `*Workflow status:*\nTask proposed`]),
    section(`I found a likely owner signal: *${owner || "firmware-validation"}*.\nI can draft a message and create a tracked task so this does not stay implicit.`),
    section(`Proposed task: *${safeTask.title || "Resolve engineering ownership blocker"}*\nOwner: ${safeTask.owner || owner || "unassigned"}\nDue: ${safeTask.due || "next business day"}\nSeverity: ${safeTask.severity || "medium"}`),
    actions([
      button("Post owner message", "post_owner_message", "primary"),
      button("Approve task", "approve_task")
    ])
  ];
}

function header(text) {
  return { type: "header", text: { type: "plain_text", text: text.slice(0, 150), emoji: true } };
}

function section(text) {
  return { type: "section", text: { type: "mrkdwn", text: text.slice(0, 2900) } };
}

function sectionList(title, items) {
  const safeItems = Array.isArray(items) ? items : [];
  const body = safeItems.length ? safeItems.map((item) => `- ${item}`).join("\n") : "- None detected";
  return section(`*${title}*\n${body}`);
}

function agentActivity(steps) {
  return section(`*Agent Activity*\n${steps.map((step) => `✓ ${step}`).join("\n")}`);
}

function toolSummary(tools) {
  return context([`Tools called: ${tools.map((tool) => `\`${tool}\``).join(", ")}`]);
}

function evidenceSummary(sources) {
  const visibleSources = sources.length ? sources.slice(0, 4).join(", ") : "No sources retrieved";
  return context([`Retrieved sources: ${visibleSources}`]);
}

function fields(values) {
  return { type: "section", fields: values.map((value) => ({ type: "mrkdwn", text: value })) };
}

function context(elements) {
  return { type: "context", elements: elements.map((text) => ({ type: "mrkdwn", text })) };
}

function actions(elements) {
  return { type: "actions", elements };
}

function button(text, actionId, style) {
  return {
    type: "button",
    text: { type: "plain_text", text, emoji: true },
    action_id: actionId,
    value: actionId,
    ...(style ? { style } : {})
  };
}

function divider() {
  return { type: "divider" };
}

function confidenceEmoji(confidence) {
  return confidence === "high" ? ":large_green_circle:" : confidence === "medium" ? ":large_yellow_circle:" : ":red_circle:";
}

function severityEmoji(severity) {
  return severity === "high" ? ":rotating_light:" : severity === "medium" ? ":warning:" : ":information_source:";
}
