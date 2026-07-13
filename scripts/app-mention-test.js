import assert from "node:assert/strict";
import { searchSlackHistory } from "../backend/src/slackIntel.js";
import {
  createAppMentionHandler,
  isOwnershipQuestion,
  stripAppMention
} from "../slack-app/src/appMention.js";

const event = {
  type: "app_mention",
  user: "U123456",
  text: "<@U0BGTSLN19U> Why is the motor controller failing?",
  ts: "1720845000.000100",
  channel: "C0FALCONX4"
};

const calls = [];
const toolCalls = [];
const client = {
  chat: {
    async postMessage(payload) {
      calls.push({ method: "postMessage", payload });
      return { ok: true, ts: "1720845000.000200" };
    },
    async update(payload) {
      calls.push({ method: "update", payload });
      return { ok: true, ts: payload.ts };
    }
  }
};

const handler = createAppMentionHandler({
  callTool: async (name, args) => {
    toolCalls.push({ name, args });
    return { answer: "Grounded motor controller answer", confidence: "high", citations: [] };
  },
  loadingBlocks: (question) => [{ type: "section", text: { type: "mrkdwn", text: question } }],
  answerBlocks: (answer) => [{ type: "section", text: { type: "mrkdwn", text: answer.answer } }]
});

await handler({ event, client, logger: { error() {} } });

assert.equal(stripAppMention(event.text), "Why is the motor controller failing?");
assert.deepEqual(toolCalls, [
  {
    name: "answer_engineering_question",
    args: { question: "Why is the motor controller failing?" }
  }
]);
assert.equal(calls[0].method, "postMessage");
assert.equal(calls[0].payload.channel, event.channel);
assert.equal(calls[0].payload.thread_ts, event.ts);
assert.equal(calls[0].payload.blocks[0].text.text, "Why is the motor controller failing?");
assert.equal(calls[1].method, "update");
assert.equal(calls[1].payload.channel, event.channel);
assert.equal(calls[1].payload.ts, "1720845000.000200");
assert.equal(calls[1].payload.blocks[0].text.text, "Grounded motor controller answer");

const ownershipQuestions = [
  "Who owns firmware validation?",
  "Who is responsible for the thermal sweep?",
  "Find the owner of release sign-off."
];
for (const question of ownershipQuestions) {
  assert.equal(isOwnershipQuestion(question), true);
}
assert.equal(isOwnershipQuestion("Why is the motor controller failing?"), false);

const ownershipToolCalls = [];
const ownershipUpdates = [];
const ownershipClient = {
  chat: {
    async postMessage() {
      return { ok: true, ts: "1720845000.000300" };
    },
    async update(payload) {
      ownershipUpdates.push(payload);
      return { ok: true, ts: payload.ts };
    }
  }
};
const ownershipHandler = createAppMentionHandler({
  callTool: async (name, args) => {
    ownershipToolCalls.push({ name, args });
    assert.equal(name, "search_slack_history");
    return { results: await searchSlackHistory(args.query, args) };
  },
  loadingBlocks: () => [],
  answerBlocks: (answer) => [{ type: "section", text: { type: "mrkdwn", text: JSON.stringify(answer) } }]
});

for (const question of ownershipQuestions) {
  await ownershipHandler({
    event: { ...event, text: `<@U0BGTSLN19U> ${question}` },
    client: ownershipClient,
    logger: { error() {} }
  });
}

assert.equal(ownershipToolCalls.length, ownershipQuestions.length);
assert.ok(ownershipToolCalls.every((call) => call.name === "search_slack_history"));
assert.match(ownershipToolCalls[0].args.query, /Who owns firmware validation\?/);
for (const update of ownershipUpdates) {
  const ownershipResult = JSON.parse(update.blocks[0].text.text);
  assert.match(ownershipResult.answer, /Elena Brooks owns validation execution/);
  assert.deepEqual(ownershipResult.toolsCalled, ["search_slack_history()"]);
  assert.equal(ownershipResult.confidence, "high");
  assert.ok(
    ownershipResult.citations.some((citation) =>
      /Elena owns validation execution/.test(citation.excerpt)
    )
  );
  assert.ok(
    ownershipResult.citations.some(
      (citation) => citation.source === "#eng-platform | 2026-06-30T16:45:00Z"
    )
  );
}

const loggedErrors = [];
const failingHandler = createAppMentionHandler({
  callTool: async () => {
    throw new Error("simulated MCP failure");
  },
  loadingBlocks: () => [],
  answerBlocks: () => []
});

await assert.rejects(
  failingHandler({
    event,
    client,
    logger: { error: (message) => loggedErrors.push(message) }
  }),
  /simulated MCP failure/
);
assert.match(loggedErrors[0], /\[app_mention\].*C0FALCONX4.*simulated MCP failure/s);

console.log("Slack app mention regression test passed.");
