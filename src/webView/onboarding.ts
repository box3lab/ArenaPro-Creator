import * as vscode from "vscode";
import path from "path";
import fs from "fs";
import { exec } from "child_process";
import { $context } from "@ap/extension";
import { getPackageJson } from "@ap/util/packageJson";
import { PackageConfig } from "@ap/types/config";
import getFilePath from "@ap/util/vscode/getFilePath";
import {
  ConfigurationItem,
  ConfigurationKey,
} from "@ap/util/vscode/setInsConfig";
import { CommandId } from "@ap/command";
import { isHmrActive } from "@ap/tools/hmr";

// --- Globals ---
let currentPanel: vscode.WebviewPanel | undefined = undefined;
let pollingInterval: NodeJS.Timeout | undefined = undefined;

// --- Helper Functions ---
const execShell = (cmd: string): Promise<string> =>
  new Promise((resolve, reject) => {
    exec(cmd, (err, stdout, stderr) => {
      if (err) {
        return reject(err);
      }
      resolve(stdout || stderr);
    });
  });

// --- Individual Check Functions ---

/**
 * Checks for Node.js and npm installation.
 */
async function checkEnvironment() {
  try {
    const nodeVersionOutput = await execShell("node -v");
    const nodeVersion = nodeVersionOutput.trim();
    const majorVersion = parseInt(
      nodeVersion.replace("v", "").split(".")[0],
      10,
    );

    if (majorVersion < 20) {
      return {
        status: "error",
        text: `Node.js 版本过低 (需要 >= v20, 当前为 ${nodeVersion})。请升级 Node.js。`,
        action: "show",
      };
    }

    const npmVersion = (await execShell("npm -v")).trim();
    return {
      status: "success",
      text: `已安装 Node.js (${nodeVersion}) 和 npm (${npmVersion})`,
      action: "hide",
    };
  } catch (error) {
    return {
      status: "error",
      text: "未检测到 Node.js 或 npm。请确保它们已正确安装并添加到系统路径中。",
      action: "show",
    };
  }
}

/**
 * Checks user login status.
 */
function checkLoginStatus() {
  const accountToken = vscode.workspace
    .getConfiguration(ConfigurationItem.USER_CENTER_TOOL)
    .get<string>(ConfigurationKey.ACCOUNT_TOKEN);
  const ua = vscode.workspace
    .getConfiguration(ConfigurationItem.USER_CENTER_TOOL)
    .get<string>(ConfigurationKey.USER_AGNET);

  if (accountToken && ua) {
    return {
      status: "success",
      text: "已登录神岛账号。",
      action: "hide",
    };
  }
  return {
    status: "error",
    text: "未登录神岛账号，请点击右侧按钮进行登录。",
    action: "show",
  };
}

/**
 * Checks if a workspace is open.
 */
function checkWorkspace() {
  const workspaceFolder = getFilePath();
  if (!workspaceFolder) {
    return {
      status: "error",
      text: "请先打开一个项目文件夹作为工作区。",
      action: "show",
      path: null,
    };
  }
  return {
    status: "success",
    text: `已在工作区中打开项目: ${path.basename(workspaceFolder)}`,
    action: "hide",
    path: workspaceFolder,
  };
}

/**
 * Checks for project initialization (dao3.config.json).
 */
async function checkProjectInitialization() {
  const configPath = getFilePath("dao3.config.json");
  if (!configPath || !fs.existsSync(configPath)) {
    return {
      status: "error",
      text: "当前不是有效的神岛项目，请点击右侧按钮进行初始化。",
      action: "show",
    };
  }
  return {
    status: "success",
    text: "项目已初始化 (dao3.config.json 存在)。",
    action: "hide",
  };
}

/**
 * Checks for installed dependencies (node_modules).
 */
async function checkDependencies() {
  const nodeModulesPath = getFilePath("node_modules");
  if (!nodeModulesPath || !fs.existsSync(nodeModulesPath)) {
    return {
      status: "error",
      text: "项目依赖未安装，请点击右侧按钮进行安装。",
      action: "show",
    };
  }
  return {
    status: "success",
    text: "项目依赖已安装。",
    action: "hide",
  };
}

/**
 * Checks for cloud map connection.
 */
async function checkMapConnection() {
  try {
    const arenaProMapConfig = await getPackageJson<PackageConfig["map"]>("map");
    if (arenaProMapConfig && arenaProMapConfig.id) {
      return {
        status: "success",
        text: `已连接到云端地图 (ID: ${arenaProMapConfig.id})。`,
        action: "hide",
      };
    }
    throw new Error("No mapId found");
  } catch (e) {
    return {
      status: "error",
      text: "项目未连接到云端地图，请点击右侧按钮进行连接。",
      action: "show",
    };
  }
}

/**
 * Checks if HMR is active.
 */
function checkHmrStatus(workspaceFolder: string) {
  if (isHmrActive(workspaceFolder)) {
    return {
      status: "success",
      text: "HMR (热模块重载) 已激活。",
      action: "hide",
    };
  }
  return {
    status: "error",
    text: "HMR (热模块重载) 未激活，请点击右侧按钮启动。",
    action: "show",
  };
}

// --- Main Logic ---

const performChecks = async (panel: vscode.WebviewPanel) => {
  const statuses: any = {
    "check-env": await checkEnvironment(),
    "check-login": checkLoginStatus(),
  };

  const workspaceCheck = checkWorkspace();
  statuses["check-workspace"] = workspaceCheck;

  if (workspaceCheck.status !== "success") {
    const blockedText = "请先打开一个工作区。";
    statuses["check-project"] = { text: blockedText, action: "hide" };
    statuses["check-dependencies"] = { text: blockedText, action: "hide" };
    statuses["check-map"] = { text: blockedText, action: "hide" };
    statuses["check-hmr"] = { text: blockedText, action: "hide" };
  } else {
    const projectCheck = await checkProjectInitialization();
    statuses["check-project"] = projectCheck;

    if (projectCheck.status !== "success") {
      const blockedText = "请先初始化项目。";
      statuses["check-dependencies"] = { text: blockedText, action: "hide" };
      statuses["check-map"] = { text: blockedText, action: "hide" };
      statuses["check-hmr"] = { text: blockedText, action: "hide" };
    } else {
      statuses["check-dependencies"] = await checkDependencies();
      statuses["check-map"] = await checkMapConnection();
      statuses["check-hmr"] = checkHmrStatus(workspaceCheck.path!);
    }
  }

  panel.webview.postMessage({ command: "update-status", statuses });
};

/**
 * Refreshes the webview with the latest check statuses.
 */
export function refreshOnboardingView() {
  if (currentPanel) {
    performChecks(currentPanel);
  }
}

/**
 * Handles messages sent from the webview.
 */
function handleWebviewMessage(message: any) {
  switch (message.command) {
    case "open-folder":
      vscode.commands.executeCommand(CommandId.ap_files_focusFilesExplorer);
      return;
    case "install-dependencies":
      const installTerminal = vscode.window.createTerminal({
        name: "ArenaPro",
      });
      installTerminal.sendText("npm install");
      installTerminal.show();
      return;
    case "create-project":
      const createTerminal = vscode.window.createTerminal({
        name: "ArenaPro",
        message:
          "欢迎使用ArenaPro Creator！程序正在创建中，请耐心等待。如遇问题，请访问：https://docs.dao3.fun/arenapro/zh/bestPractices/nodejsTest.html 获取帮助。",
      });
      createTerminal.sendText(
        "npx --registry=https://mirrors.cloud.tencent.com/npm/ create-arena-project@latest .",
      );
      createTerminal.show();
      return;
    case "link-map":
      vscode.commands.executeCommand(CommandId.file_mapTool);
      return;
    case "start-hmr":
      vscode.commands.executeCommand(CommandId.file_reHMR);
      return;
    case "open-url":
      vscode.env.openExternal(vscode.Uri.parse(message.url));
      return;
    case "login":
      vscode.commands.executeCommand(CommandId.userCenterTool_accountsLogin);
      return;
  }
}

/**
 * Creates and configures the webview panel.
 */
function createAndSetupPanel(): vscode.WebviewPanel {
  const column =
    vscode.window.activeTextEditor?.viewColumn || vscode.ViewColumn.One;
  const panel = vscode.window.createWebviewPanel(
    "arenaOnboarding",
    "ArenaPro 项目引导",
    column,
    {
      enableScripts: true,
      localResourceRoots: [
        vscode.Uri.joinPath($context.extensionUri, "assets"),
      ],
    },
  );

  panel.iconPath = vscode.Uri.joinPath(
    $context.extensionUri,
    "image",
    "icon.png",
  );

  const htmlPath = vscode.Uri.joinPath(
    $context.extensionUri,
    "assets",
    "onboarding",
    "onboarding.html",
  );
  const cssPath = vscode.Uri.joinPath(
    $context.extensionUri,
    "assets",
    "onboarding",
    "onboarding.css",
  );
  const jsPath = vscode.Uri.joinPath(
    $context.extensionUri,
    "assets",
    "onboarding",
    "onboarding.js",
  );

  const cssUri = panel.webview.asWebviewUri(cssPath);
  const jsUri = panel.webview.asWebviewUri(jsPath);

  let htmlContent = fs.readFileSync(htmlPath.fsPath, "utf8");
  htmlContent = htmlContent
    .replace(
      '<link rel="stylesheet" href="onboarding.css">',
      `<link rel="stylesheet" href="${cssUri}">`,
    )
    .replace(
      '<script src="onboarding.js"></script>',
      `<script src="${jsUri}"></script>`,
    );

  panel.webview.html = htmlContent;
  return panel;
}

/**
 * Shows the onboarding webview panel.
 */
export function showOnboardingView() {
  if (currentPanel) {
    currentPanel.reveal(currentPanel.viewColumn);
    performChecks(currentPanel);
    return;
  }

  currentPanel = createAndSetupPanel();

  if (pollingInterval) {
    clearInterval(pollingInterval);
  }
  pollingInterval = setInterval(() => {
    if (currentPanel) {
      console.log("Polling for onboarding status updates...");
      performChecks(currentPanel);
    }
  }, 5000);

  currentPanel.onDidDispose(
    () => {
      currentPanel = undefined;
      if (pollingInterval) {
        clearInterval(pollingInterval);
        pollingInterval = undefined;
      }
    },
    null,
    $context.subscriptions,
  );

  currentPanel.webview.onDidReceiveMessage(
    handleWebviewMessage,
    undefined,
    $context.subscriptions,
  );

  performChecks(currentPanel);
}
