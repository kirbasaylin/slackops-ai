import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

let clientPromise;

export async function getMcpClient() {
  if (!clientPromise) {
    const command = process.env.MCP_SERVER_COMMAND || process.execPath;
    const args = (process.env.MCP_SERVER_ARGS || "mcp-server/src/index.js").split(" ").filter(Boolean);
    const transport = new StdioClientTransport({ command, args });
    const client = new Client({ name: "slackops-slack-agent", version: "0.1.0" });
    clientPromise = client.connect(transport).then(() => client);
  }
  return clientPromise;
}

export async function callTool(name, args) {
  const client = await getMcpClient();
  const response = await client.callTool({ name, arguments: args });
  const text = response.content?.find((item) => item.type === "text")?.text || "{}";
  return JSON.parse(text);
}
