import dotenv from "dotenv";
import { App } from "@slack/bolt";
import { callTool } from "./mcpClient.js";
import { createAppMentionHandler } from "./appMention.js";
import { answerBlocks, blockerBlocks, loadingBlocks, summaryBlocks, workflowBlocks } from "./blockKit.js";

dotenv.config();

if (!hasSlackCredentials()) {
  console.log("Slack credentials are not configured. Set SLACK_BOT_TOKEN, SLACK_SIGNING_SECRET, and SLACK_APP_TOKEN to run the Slack app.");
  process.exit(0);
}

const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET,
  socketMode: Boolean(process.env.SLACK_APP_TOKEN),
  appToken: process.env.SLACK_APP_TOKEN
});

app.event(
  "app_mention",
  createAppMentionHandler({ callTool, loadingBlocks, answerBlocks })
);

app.command("/slackops", async ({ command, ack, respond }) => {
  await ack();
  const [mode, ...rest] = command.text.trim().split(/\s+/);

  if (mode === "summarize") {
    await respond({ response_type: "in_channel", blocks: loadingBlocks("Summarize this channel") });
    const summary = await callTool("summarize_channel", { channel: "eng-platform", lookback: 80 });
    await respond({ response_type: "in_channel", replace_original: true, blocks: summaryBlocks(summary) });
    return;
  }

  if (mode === "blockers") {
    await respond({ response_type: "in_channel", blocks: loadingBlocks("Find engineering blockers") });
    const { blockers } = await callTool("identify_blockers", { channel: "eng-platform", lookback: 80 });
    await respond({ response_type: "in_channel", replace_original: true, blocks: blockerBlocks(blockers) });
    return;
  }

  const question = rest.length ? rest.join(" ") : command.text || "What needs attention?";
  await respond({ response_type: "ephemeral", blocks: loadingBlocks(question) });
  const answer = await callTool("answer_engineering_question", { question });
  await respond({ response_type: "in_channel", replace_original: true, blocks: answerBlocks(answer) });
});

app.message(/why|where|what changed|blocked|failing|owner/i, async ({ message, say }) => {
  const text = message.text || "";
  await say({ thread_ts: message.ts, blocks: loadingBlocks(text) });

  if (/blocked|owner/i.test(text)) {
    const history = await callTool("search_slack_history", { query: text, channel: "eng-platform", limit: 6 });
    const owner = history.results?.find((item) => /maya|firmware|validation/i.test(item.text))?.user || "Maya Chen";
    const task = await callTool("create_task", {
      title: "Resolve firmware validation ownership blocker",
      owner,
      severity: "high",
      source: "Slack blocker analysis",
      due: "today EOD"
    });
    await say({ thread_ts: message.ts, blocks: workflowBlocks({ owner, task }) });
    return;
  }

  const answer = await callTool("answer_engineering_question", { question: text });
  await say({ thread_ts: message.ts, blocks: answerBlocks(answer) });
});

app.action(/create_|draft_|post_|approve_|search_/, async ({ ack, body, respond }) => {
  await ack();
  await respond({
    response_type: "ephemeral",
    text: `SlackOps AI captured action \`${body.actions?.[0]?.action_id}\`. In production this would call Jira, Linear, GitHub, or Slack Workflow Builder.`
  });
});

const port = Number(process.env.PORT || 3000);
await app.start(port);
console.log(`SlackOps AI Bolt app is running on port ${port}`);

function hasSlackCredentials() {
  return ["SLACK_BOT_TOKEN", "SLACK_SIGNING_SECRET", "SLACK_APP_TOKEN"].every((key) => {
    const value = process.env[key] || "";
    return value && !value.includes("your-") && !value.endsWith("...");
  });
}
