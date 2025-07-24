import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import express, { Request, Response } from "express";
import { Server } from "http";
import { mcpServer } from "../mcp";
import {
  ConfigurationItem,
  ConfigurationKey,
  setInsConfig,
} from "@ap/util/vscode/setInsConfig";
import { login, loginState, setLoginState } from "@ap/user/accountsLogin";
import NodeRSA from "node-rsa";

// 常量定义
const SERVER_PORT = 25315;
const MCP_ENDPOINT = "/ap-mcp";
const MCP_MESSAGES_ENDPOINT = "/ap-mcp-messages";
const AUTH_CALLBACK_ENDPOINT = "/auth/callback";

const RSA_PUBLIC_KEY = `
-----BEGIN PRIVATE KEY-----
MIICdgIBADANBgkqhkiG9w0BAQEFAASCAmAwggJcAgEAAoGBAL+H9qrHvV6w1tee
vzvfqpyXI/F+9F2tX+IYKe5zNkS/H7UK50L8NocajK/rGIgXw4gFqDi9qmMmK/Dn
oRhzxHByF4cNUbMqQX79QuIrEtREMX1wO0wxsPzdCo/8wcOCuyPb61/sWlAyxfwX
VIahLo4qT5EI2q8PYXhu2wuFEoVTAgMBAAECgYAVhuyciVKpf+rF1VvdGOiOLRan
IAPLO59ZRCoCWQSyeWDQ8mbHyp0+VieV5jCdqz4Y3bnolri96B5sNzyOCQT9BKaD
BeSGoz+65BsJRsgIxsRVudIJsqEYgkkeLwcloNPfGa2OJRG31rPessW4Hd1gphr5
yFrVCP9sux0zTe9C0QJBAOW2R/W2RBtAvuQLwNnLbbVPoeZbU3iZxh1Wz/ktt+lu
HNdmtQH529bfgCs+VMK/zDf07digDYTiGUtGmI6MsMcCQQDVcx8armQnUXHoNt+j
ZHh2p5efkdxXICQSkb56zwkHJExDiio7xquIvlQ14+jCpZT+HTIfCf8JMhZqEF5H
jNMVAkALecG6irJ4UhG3PscRmlIOvr2tzl4rJjN5f77ACgKoDLIwKJdeU+chouS6
RFDjscU3/mpragOC4fC1i/9PD8Q9AkBTT/fYBjF5V0TKioCH2fNa/NclpV0HdLgf
t1tNu/meHADYa9lIM6dIXGGqFycGsnKRLPwfOVueTzqIc5MZAlJxAkEAnqyvJoAe
xwbxPk13TrRDAN8qMmlAw1n0UFGva2MF13bW893Dhm2B4jov7gSHd8W/ZnF9qSOp
OskVmbVl2Bxn6Q==
-----END PRIVATE KEY-----
`;

// 全局变量
let serverInstance: Server | null = null;
let transport: SSEServerTransport | null = null;

/**
 * 创建错误页面HTML
 */
function createErrorPage(errorMessage: string): string {
  return `<!DOCTYPE html>
      <html lang="zh-CN">
      <head>
          <meta charset="UTF-8">
          <link rel="icon" href="https://assets.box3.fun/u226/NJ2V0DqDB2L6/00CVarTOCZ1TiDwpIcZ5QWSgeFHgpJxiiY4aC8KroOk.png"></link>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>授权失败 - ArenaPro</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <style>
        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }
        
        body {
            font-family: 'Inter', 'Microsoft YaHei', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background-color: #1E1E1E;
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 20px;
            color: #E0E0E0;
        }
        
        .error-container {
            background-color: #2D2D2D;
            border-radius: 16px;
            padding: 48px 40px;
            text-align: center;
            max-width: 480px;
            width: 100%;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
            border: 1px solid #3A3A3A;
            animation: slideIn 0.6s ease-out;
        }
        
        @keyframes slideIn {
            from {
                opacity: 0;
                transform: translateY(30px) scale(0.95);
            }
            to {
                opacity: 1;
                transform: translateY(0) scale(1);
            }
        }
        
        .error-icon {
            width: 60px;
            height: 60px;
            margin: 0 auto 24px;
            background-color: #D9534F;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            animation: pulse 2s ease-in-out infinite;
        }
        
        .error-icon::before {
            content: '✗';
            color: white;
            font-size: 28px;
            font-weight: 600;
        }
        
        @keyframes pulse {
            0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(217, 83, 79, 0.4); }
            50% { transform: scale(1.05); box-shadow: 0 0 0 10px rgba(217, 83, 79, 0); }
        }
        
        .error-title {
            font-size: 28px;
            font-weight: 700;
            color: #E0E0E0;
            margin-bottom: 16px;
        }
        
        .error-subtitle {
            font-size: 16px;
            color: #888888;
            margin-bottom: 24px;
        }
        
        .error-message {
            background-color: #3A3A3A;
            border: 1px solid #555;
            border-radius: 12px;
            padding: 16px;
            color: #E0E0E0;
            font-size: 14px;
            font-weight: 500;
            margin-bottom: 32px;
            word-break: break-word;
            text-align: left;
        }
        
        .footer-text {
            margin-top: 24px;
            font-size: 12px;
            color: #888888;
        }
    </style>
        </head>
        <body>
    <div class="error-container">
        <div class="error-icon"></div>
        <h1 class="error-title">授权失败</h1>
        <p class="error-subtitle">ArenaPro插件无法完成授权</p>
        <div class="error-message">${errorMessage}</div>
       
    </div>
        </body>
</html>`;
}

/**
 * 创建成功页面HTML
 */
function createSuccessPage(): string {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
      <link rel="icon" href="https://assets.box3.fun/u226/NJ2V0DqDB2L6/00CVarTOCZ1TiDwpIcZ5QWSgeFHgpJxiiY4aC8KroOk.png"></link>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>授权成功 - ArenaPro</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <style>
        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }
        
        body {
            font-family: 'Inter', 'Microsoft YaHei', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background-color: #1E1E1E;
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 20px;
            color: #E0E0E0;
        }
        
        .success-container {
            background-color: #2D2D2D;
            border-radius: 16px;
            padding: 48px 40px;
            text-align: center;
            max-width: 480px;
            width: 100%;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
            border: 1px solid #3A3A3A;
            animation: slideIn 0.6s ease-out;
        }
        
        @keyframes slideIn {
            from {
                opacity: 0;
                transform: translateY(30px) scale(0.95);
            }
            to {
                opacity: 1;
                transform: translateY(0) scale(1);
            }
        }
        
        .success-icon {
            width: 60px;
            height: 60px;
            margin: 0 auto 24px;
            background-color: #28a745;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            animation: bounce 1.5s ease-in-out;
        }
        
        .success-icon::before {
            content: '✓';
            color: white;
            font-size: 28px;
            font-weight: 700;
        }
        
        @keyframes bounce {
            0%, 20%, 50%, 80%, 100% {
                transform: translateY(0) scale(1);
            }
            40% {
                transform: translateY(-10px) scale(1.1);
            }
            60% {
                transform: translateY(-5px) scale(1.05);
            }
        }
        
        .success-title {
            font-size: 28px;
            font-weight: 700;
            color: #E0E0E0;
            margin-bottom: 16px;
        }
        
        .success-subtitle {
            font-size: 16px;
            color: #888888;
            margin-bottom: 24px;
        }
        
        .success-message {
            background-color: #3A3A3A;
            border: 1px solid #555;
            border-radius: 12px;
            padding: 20px;
            color: #E0E0E0;
            font-size: 16px;
            font-weight: 500;
            margin-bottom: 32px;
        }

        .footer-text {
            margin-top: 24px;
            font-size: 12px;
            color: #888888;
        }
        
        .countdown {
            margin-top: 16px;
            font-size: 14px;
            color: #888888;
            font-weight: 500;
        }
    </style>
</head>
<body>
    <div class="success-container">
        <div class="success-icon"></div>
        <h1 class="success-title">授权成功!</h1>
        <p class="success-subtitle">ArenaPro插件已成功登录</p>
        <div class="success-message">
            您已成功完成授权，现在可以使用所有ArenaPro功能，请返回编辑器继续使用。
        </div>
    </div>
</body>
</html>`;
}

/**
 * 验证授权参数
 */
function validateAuthParams(params: any): {
  isValid: boolean;
  errorMessage?: string;
} {
  if (!params.error) {
    if (!params.state || Number(params.state) !== loginState) {
      return {
        isValid: false,
        errorMessage: "缺失state或state不匹配，请重新授权",
      };
    }
  }
  if (!params.access_token || params.error) {
    return { isValid: false, errorMessage: params.error || "缺失access_token" };
  }

  return { isValid: true };
}

/**
 * 解密访问令牌
 */
function decryptAccessToken(encryptedToken: string): {
  success: boolean;
  data?: Record<string, string>;
  errorMessage?: string;
} {
  try {
    const rsa = new NodeRSA(RSA_PUBLIC_KEY);
    const decryptedData = JSON.parse(rsa.decrypt(encryptedToken, "utf8"));
    if (decryptedData.state !== loginState.toString()) {
      return {
        success: false,
        errorMessage: "缺失state或state不匹配，请重新授权",
      };
    }
    setLoginState(0);
    if (!decryptedData.token || !decryptedData.userAgent) {
      return { success: false, errorMessage: "token或userAgent缺失" };
    }

    return { success: true, data: decryptedData };
  } catch (error) {
    return { success: false, errorMessage: (error as Error).message };
  }
}

/**
 * 保存用户配置
 */
async function saveUserConfig(token: string, userAgent: string): Promise<void> {
  await Promise.all([
    setInsConfig(
      ConfigurationItem.USER_CENTER_TOOL,
      ConfigurationKey.ACCOUNT_TOKEN,
      token
    ),
    setInsConfig(
      ConfigurationItem.USER_CENTER_TOOL,
      ConfigurationKey.USER_AGNET,
      userAgent
    ),
  ]);
}

/**
 * 处理MCP连接
 */
function handleMcpConnection(req: Request, res: Response): void {
  transport = new SSEServerTransport(MCP_MESSAGES_ENDPOINT, res);
  mcpServer?.connect(transport);
}

/**
 * 处理授权回调
 */
async function handleAuthCallback(req: Request, res: Response): Promise<void> {
  const params = req.query;

  // 验证参数
  const validation = validateAuthParams(params);
  if (!validation.isValid) {
    res.send(createErrorPage(validation.errorMessage!));
    return;
  }

  // 解密令牌
  const decryptResult = decryptAccessToken(params.access_token as string);
  if (!decryptResult.success) {
    res.send(createErrorPage(decryptResult.errorMessage!));
    return;
  }

  const { token, userAgent } = decryptResult.data!;

  try {
    // 保存配置并登录
    await saveUserConfig(token, userAgent);
    login();

    // 返回成功页面
    res.send(createSuccessPage());
  } catch (error) {
    res.send(createErrorPage(`配置保存失败: ${(error as Error).message}`));
  }
}

/**
 * 处理MCP消息
 */
function handleMcpMessages(req: Request, res: Response): void {
  if (transport) {
    transport.handlePostMessage(req, res);
  } else {
    res.status(503).json({ error: "MCP transport not available" });
  }
}

/**
 * 创建HTTP服务器
 */
export function createHttpServer(): express.Application {
  const app = express();

  // 中间件
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // 路由
  app.get(MCP_ENDPOINT, handleMcpConnection);
  app.get(AUTH_CALLBACK_ENDPOINT, handleAuthCallback);
  app.post(MCP_MESSAGES_ENDPOINT, handleMcpMessages);

  // 启动服务器
  serverInstance = app.listen(SERVER_PORT, (error?: Error) => {
    if (error) {
      console.error(`启动ArenaPro服务器失败: ${error.message}`);
    } else {
      console.log(`ArenaPro服务器已启动，端口: ${SERVER_PORT}`);
    }
  });

  return app;
}

/**
 * 关闭服务器
 */
export function stopHttpServer(): void {
  if (serverInstance) {
    serverInstance.close(() => {
      console.log("ArenaPro服务器已停止");
    });
    serverInstance = null;
    transport = null;
  }
}
