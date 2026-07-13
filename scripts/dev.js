import { spawn } from "node:child_process";
import http from "node:http";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const env = { ...process.env };
loadEnv(path.join(rootDir, ".env"), env);

const backendPort = Number(env.BACKEND_PORT || 8787);
const children = [];

console.log("SlackOps AI dev startup");
console.log("1. Indexing mock engineering knowledge...");
await run("node", ["backend/src/ingest.js"], { stdio: "inherit" });

console.log("2. Starting backend API...");
const backend = start("backend", "node", ["backend/src/index.js"], env);
await waitForHealth(`http://localhost:${backendPort}/health`);
console.log(`Backend ready: http://localhost:${backendPort}`);

if (hasSlackCredentials(env)) {
  console.log("3. Slack credentials found. Starting Slack Bolt app in Socket Mode...");
  start("slack", "node", ["slack-app/src/app.js"], {
    ...env,
    MCP_SERVER_COMMAND: env.MCP_SERVER_COMMAND || process.execPath,
    MCP_SERVER_ARGS: env.MCP_SERVER_ARGS || "mcp-server/src/index.js"
  });
} else {
  console.log("3. Slack credentials not configured. Skipping Slack Socket Mode.");
  console.log("   Add real SLACK_BOT_TOKEN, SLACK_SIGNING_SECRET, and SLACK_APP_TOKEN to .env to start Slack.");
}

console.log("");
console.log("Local demo is running.");
console.log(`Try: curl -X POST http://localhost:${backendPort}/api/ask -H "Content-Type: application/json" -d "{\\"question\\":\\"Why is the motor controller failing?\\"}"`);
console.log("Press Ctrl+C to stop.");

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

function start(label, command, args, childEnv) {
  const child = spawn(resolveCommand(command), args, {
    cwd: rootDir,
    env: { ...childEnv, FORCE_COLOR: "1" },
    stdio: ["ignore", "pipe", "pipe"]
  });

  child.stdout.on("data", (data) => process.stdout.write(`[${label}] ${data}`));
  child.stderr.on("data", (data) => process.stderr.write(`[${label}] ${data}`));
  child.on("exit", (code, signal) => {
    if (!shuttingDown) {
      console.log(`[${label}] exited with ${signal || code}`);
      shutdown(code || 1);
    }
  });
  children.push(child);
  return child;
}

function run(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(resolveCommand(command), args, { cwd: rootDir, env, ...options });
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${command} ${args.join(" ")} exited with ${code}`));
    });
  });
}

function resolveCommand(command) {
  return command === "node" ? process.execPath : command;
}

function loadEnv(filePath, target) {
  if (!existsSync(filePath)) return;
  for (const line of readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const [key, ...valueParts] = trimmed.split("=");
    if (!target[key]) target[key] = valueParts.join("=").replace(/^["']|["']$/g, "");
  }
}

function hasSlackCredentials(source) {
  return ["SLACK_BOT_TOKEN", "SLACK_SIGNING_SECRET", "SLACK_APP_TOKEN"].every((key) => {
    const value = source[key] || "";
    return value && !value.includes("your-") && !value.endsWith("...");
  });
}

function waitForHealth(url) {
  const deadline = Date.now() + 10000;
  return new Promise((resolve, reject) => {
    const attempt = () => {
      http
        .get(url, (res) => {
          res.resume();
          if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) resolve();
          else retry();
        })
        .on("error", retry);
    };
    const retry = () => {
      if (Date.now() > deadline) reject(new Error(`Timed out waiting for ${url}`));
      else setTimeout(attempt, 250);
    };
    attempt();
  });
}

let shuttingDown = false;
function shutdown(code = 0) {
  shuttingDown = true;
  for (const child of children) child.kill();
  process.exit(typeof code === "number" ? code : 0);
}
