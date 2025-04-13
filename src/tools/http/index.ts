import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import express from "express";
import { Server } from "http";
import { mcpServer } from "../mcp";
let serverInstance: Server | null = null;
let transport: SSEServerTransport | null = null;
// 创建HTTP服务器
export function createHttpServer() {
  const app = express();

  app.get("/ap-mcp", (req, res) => {
    res.setHeader("Connection", "keep-alive");
    res.setHeader("Keep-Alive", "timeout=3600"); // 设置1小时保持连接
    transport = new SSEServerTransport("/ap-mcp-messages", res);
    mcpServer?.connect(transport);
  });

  app.post("/ap-mcp-messages", (req, res) => {
    if (transport) {
      transport.handlePostMessage(req, res);
    }
  });

  serverInstance = app.listen(25315, (error) => {
    if (error) {
      console.error(`启动ArenaPro服务器失败: ${(error as Error).message}`);
    }
  });
  return app;
}

// 关闭服务器
export function stopHttpServer() {
  if (serverInstance) {
    serverInstance.close(() => {
      console.log("ArenaPro服务器已停止");
    });
    serverInstance = null;
  }
}
