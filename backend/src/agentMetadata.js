export const blockerActivity = [
  "Understanding request",
  "Calling MCP tool: search_slack_history()",
  "Analyzing engineering blockers",
  "Generating recommended next steps"
];

export const summaryActivity = [
  "Understanding request",
  "Calling MCP tool: summarize_channel()",
  "Calling MCP tool: search_slack_history()",
  "Retrieving channel evidence",
  "Generating summary"
];

export const ownerActivity = [
  "Understanding request",
  "Calling MCP tool: search_slack_history()",
  "Retrieving ownership evidence",
  "Generating recommendation"
];

export const taskActivity = [
  "Understanding request",
  "Calling MCP tool: search_slack_history()",
  "Calling MCP tool: create_task()",
  "Retrieving workflow evidence",
  "Generating task proposal"
];

export function confidenceFromEvidence(evidence, preferred = "medium") {
  if (!evidence?.length) return "low";
  return preferred;
}

export function evidenceFromBlockers(blockers) {
  return (blockers || []).map((blocker) => ({
    channel: blocker.channel || "eng-platform",
    ts: blocker.ts,
    user: blocker.owner || "unknown",
    text: blocker.blocker || "No blocker text available."
  }));
}
