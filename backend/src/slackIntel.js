import { loadSlackHistory } from "./data.js";

export async function summarizeChannel({ channel = "eng-platform", lookback = 80 } = {}) {
  const messages = await relevantMessages(channel, lookback);
  return {
    channel,
    decisions: extractLines(messages, ["decided", "decision", "approved", "ship", "rollback"]),
    unresolvedQuestions: extractLines(messages, ["?", "unknown", "needs answer", "unclear"]),
    assignedTasks: extractAssignments(messages),
    deadlines: extractLines(messages, ["today", "tomorrow", "friday", "eod", "deadline", "by "])
  };
}

export async function getSlackEvidence({ channel = "eng-platform", lookback = 80, limit = 6, query } = {}) {
  const messages = query
    ? await searchSlackHistory(query, { channel, limit })
    : await relevantMessages(channel, lookback);

  return messages.slice(0, limit).map((message) => ({
    channel: message.channel,
    ts: message.ts,
    user: message.user,
    text: message.text
  }));
}

export async function identifyBlockers({ channel = "eng-platform", lookback = 80 } = {}) {
  const messages = await relevantMessages(channel, lookback);
  return messages
    .filter((message) => /block|blocked|failing|can't|cannot|waiting|owner|risk/i.test(message.text))
    .map((message) => ({
      owner: message.user,
      severity: severityFor(message.text),
      blocker: message.text,
      suggestedNextStep: nextStepFor(message.text),
      channel: message.channel,
      ts: message.ts
    }))
    .slice(0, 8);
}

export async function searchSlackHistory(query, { channel = "eng-platform", limit = 8 } = {}) {
  if (!query) return [];
  const messages = await relevantMessages(channel, 200);
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  return messages
    .map((message) => {
      const text = message.text.toLowerCase();
      const score = terms.reduce((sum, term) => sum + (text.includes(term) ? 1 : 0), 0);
      return { ...message, score };
    })
    .filter((message) => message.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

async function relevantMessages(channel, lookback) {
  let history;
  try {
    history = await loadSlackHistory();
  } catch {
    return [];
  }
  return history.messages
    .filter((message) => message.channel === channel)
    .slice(-lookback);
}

function extractLines(messages, keywords) {
  return messages
    .filter((message) => keywords.some((keyword) => message.text.toLowerCase().includes(keyword)))
    .map((message) => `${message.user}: ${message.text}`)
    .slice(0, 6);
}

function extractAssignments(messages) {
  return messages
    .filter((message) => /@|owner|assigned|take|i'll|i will/i.test(message.text))
    .map((message) => `${message.user}: ${message.text}`)
    .slice(0, 8);
}

function severityFor(text) {
  if (/production|release|safety|customer|blocked/i.test(text)) return "high";
  if (/failing|waiting|risk/i.test(text)) return "medium";
  return "low";
}

function nextStepFor(text) {
  if (/owner/i.test(text)) return "Search prior decisions for the accountable owner and draft a handoff.";
  if (/failing|test/i.test(text)) return "Pull the latest test report and assign validation to the component owner.";
  if (/waiting/i.test(text)) return "Create a tracked task with a due date and escalation path.";
  return "Confirm the owner, expected outcome, and next checkpoint in-thread.";
}
