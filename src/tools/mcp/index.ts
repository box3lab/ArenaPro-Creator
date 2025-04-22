import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

export const mcpServer = new McpServer(
  {
    name: "ArenaPro-mcp",
    version: "0.0.1",
  },
  {
    capabilities: {},
  },
);
