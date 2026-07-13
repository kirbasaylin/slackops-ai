import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const port = 8899;
const baseUrl = `http://localhost:${port}`;
const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const child = spawn(process.execPath, ["backend/src/index.js"], {
  cwd: rootDir,
  env: { ...process.env, BACKEND_PORT: String(port), OPENAI_API_KEY: "" },
  stdio: ["ignore", "pipe", "pipe"]
});

let output = "";
child.stdout.on("data", (data) => {
  output += data;
});
child.stderr.on("data", (data) => {
  output += data;
});

try {
  await waitForHealth();

  const blockers = await post("/api/blockers", { channel: "eng-platform" });
  assertShape("blockers", blockers, {
    fields: ["blockers", "agentActivity", "toolsCalled", "confidence", "evidence"],
    tools: ["search_slack_history()", "identify_blockers()"],
    evidenceRequired: true
  });

  const summary = await post("/api/summarize-channel", { channel: "eng-platform" });
  assertShape("summary", summary, {
    fields: ["channel", "decisions", "agentActivity", "toolsCalled", "confidence", "evidence"],
    tools: ["summarize_channel()", "search_slack_history()"],
    evidenceRequired: true
  });

  const owner = await post("/api/search-slack", { query: "firmware validation owner", channel: "eng-platform" });
  assertShape("owner identification", owner, {
    fields: ["results", "agentActivity", "toolsCalled", "confidence", "evidence"],
    tools: ["search_slack_history()"],
    evidenceRequired: true
  });

  const task = await post("/api/tasks", {
    title: "Resolve firmware validation ownership blocker",
    owner: "Maya Chen",
    severity: "high",
    source: "release shape test",
    due: "today EOD"
  });
  assertShape("task workflow", task, {
    fields: ["id", "title", "agentActivity", "toolsCalled", "confidence", "evidence"],
    tools: ["search_slack_history()", "create_task()"],
    evidenceRequired: true
  });

  const emptyOwner = await post("/api/search-slack", { query: "zzzz-not-present", channel: "eng-platform" });
  assertShape("empty owner search", emptyOwner, {
    fields: ["results", "agentActivity", "toolsCalled", "confidence", "evidence"],
    tools: ["search_slack_history()"],
    evidenceRequired: false
  });

  console.log("Release response shape tests passed.");
} finally {
  child.kill();
}

async function waitForHealth() {
  const deadline = Date.now() + 10000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${baseUrl}/health`);
      if (response.ok) return;
    } catch {
      await delay(250);
    }
  }
  throw new Error(`Backend did not become healthy. Output:\n${output}`);
}

async function post(path, body) {
  const response = await fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  if (!response.ok) {
    throw new Error(`${path} returned ${response.status}: ${await response.text()}`);
  }
  return response.json();
}

function assertShape(name, payload, { fields, tools, evidenceRequired }) {
  for (const field of fields) {
    if (!(field in payload)) throw new Error(`${name} missing field ${field}`);
  }
  if (!Array.isArray(payload.agentActivity) || payload.agentActivity.length === 0) {
    throw new Error(`${name} missing agent activity`);
  }
  if (!Array.isArray(payload.toolsCalled)) {
    throw new Error(`${name} toolsCalled is not an array`);
  }
  for (const tool of tools) {
    if (!payload.toolsCalled.includes(tool)) throw new Error(`${name} missing tool ${tool}`);
  }
  if (!["low", "medium", "high"].includes(payload.confidence)) {
    throw new Error(`${name} confidence is invalid`);
  }
  if (!Array.isArray(payload.evidence)) {
    throw new Error(`${name} evidence is not an array`);
  }
  if (evidenceRequired && payload.evidence.length === 0) {
    throw new Error(`${name} evidence is empty`);
  }
  for (const item of payload.evidence) {
    for (const field of ["channel", "ts", "user", "text"]) {
      if (!item[field]) throw new Error(`${name} evidence item missing ${field}`);
    }
  }
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
