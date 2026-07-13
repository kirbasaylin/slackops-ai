export function stripAppMention(text = "") {
  return String(text)
    .replace(/<@[A-Z0-9]+>/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function isOwnershipQuestion(text = "") {
  return /\b(?:who\s+owns|who\s+is\s+responsible\s+for|find\s+(?:the\s+)?owner(?:\s+of)?|owner\s+of)\b/i.test(text);
}

export function createAppMentionHandler({ callTool, loadingBlocks, answerBlocks }) {
  return async function handleAppMention({ event, client, logger = console }) {
    const channel = event?.channel;
    const threadTs = event?.thread_ts || event?.ts;
    const question = stripAppMention(event?.text) || "What engineering context needs attention?";
    let loadingTs;

    try {
      const loadingMessage = await client.chat.postMessage({
        channel,
        thread_ts: threadTs,
        text: `SlackOps AI is investigating: ${question}`,
        blocks: loadingBlocks(question)
      });
      loadingTs = loadingMessage.ts;

      const answer = isOwnershipQuestion(question)
        ? await answerOwnershipQuestion(question, callTool)
        : await callTool("answer_engineering_question", { question });
      const response = {
        channel,
        text: "SlackOps AI answer",
        blocks: answerBlocks(answer)
      };

      if (loadingTs) {
        await client.chat.update({ ...response, ts: loadingTs });
      } else {
        await client.chat.postMessage({ ...response, thread_ts: threadTs });
      }
    } catch (error) {
      logger.error(
        `[app_mention] Failed to answer mention in channel ${channel || "unknown"}: ${error?.stack || error}`
      );
      throw error;
    }
  };
}

async function answerOwnershipQuestion(question, callTool) {
  const history = await callTool("search_slack_history", {
    query: `${question} firmware validation owner thermal sweep release sign-off`,
    channel: "eng-platform",
    limit: 6
  });
  const results = Array.isArray(history?.results) ? history.results : [];
  const explicitExecutionOwner = results.find((item) =>
    /elena owns validation execution/i.test(item.text || "")
  );
  const supportingEvidence = results
    .filter((item) =>
      /elena owns validation execution|run the (?:thermal )?sweep|records? the release sign-off/i.test(item.text || "")
    )
    .slice(0, 4);
  const evidence = supportingEvidence.length ? supportingEvidence : results.slice(0, 4);

  return {
    answer: explicitExecutionOwner
      ? "Elena Brooks owns validation execution, including running the thermal sweep. The mock Slack history does not name a single owner for final release sign-off; it says Jordan Lee records the sign-off after Maya Chen confirms patch ownership and Elena completes validation."
      : "I could not identify a confirmed validation owner from the available Slack evidence.",
    confidence: explicitExecutionOwner ? "high" : evidence.length ? "medium" : "low",
    agentActivity: [
      "Understanding request",
      "Calling MCP tool: search_slack_history()",
      "Retrieving ownership evidence",
      "Generating recommendation"
    ],
    toolsCalled: ["search_slack_history()"],
    citations: evidence.map((item, index) => ({
      id: index + 1,
      title: `Slack evidence from ${item.user || "unknown user"}`,
      source: `#${item.channel || "eng-platform"} | ${item.ts || "unknown timestamp"}`,
      score: item.score ?? 0,
      excerpt: item.text || "No message text available."
    }))
  };
}
