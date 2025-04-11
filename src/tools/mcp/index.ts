import express from "express";

import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { Server } from "http";
import {
  showInformationMessage,
  showErrorMessage,
} from "@ap/util/vscode/message";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

// 存储服务器实例以便后续关闭
let serverInstance: Server | null = null;

export const mcpServer = new McpServer(
  {
    name: "ArenaPro-mcp",
    version: "0.0.1",
  },
  {
    capabilities: {},
  }
);
export function startMcpServer() {
  try {
    const app = express();

    let transport: SSEServerTransport | null = null;

    app.get("/ap-mcp", (req, res) => {
      transport = new SSEServerTransport("/ap-mcp-messages", res);
      mcpServer?.connect(transport);
    });

    app.post("/ap-mcp-messages", (req, res) => {
      if (transport) {
        transport.handlePostMessage(req, res);
      }
    });

    serverInstance = app.listen(3000, (error) => {
      if (error) {
        showErrorMessage(
          `启动ArenaPro-MCP服务器失败: ${(error as Error).message}`
        );
      }
    });
  } catch (error) {
    showErrorMessage(`启动ArenaPro-MCP服务器失败: ${(error as Error).message}`);
  }
}

// 关闭MCP服务器
export function stopMcpServer() {
  if (serverInstance) {
    serverInstance.close(() => {
      console.log("ArenaPro-MCP服务器已停止");
      showInformationMessage("ArenaPro-MCP服务器已停止");
    });
    serverInstance = null;
  }
}
