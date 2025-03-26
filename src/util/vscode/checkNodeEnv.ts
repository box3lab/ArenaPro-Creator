import * as vscode from "vscode";
import { exec } from "child_process";
import { showErrorMessage } from "./message";

/**
 * 检查Node.js环境是否可用
 * @param context VS Code扩展上下文
 * @returns 返回一个Promise，解析为布尔值表示Node.js环境是否可用
 */
export async function checkNodeEnvironment(
  context: vscode.ExtensionContext,
): Promise<boolean> {
  try {
    const hasNodeJs = await checkNodeCommand(context);
    if (!hasNodeJs) {
      const result = await vscode.window.showErrorMessage(
        "ArenaPro：未检测到Node.js环境，请先安装Node.js才能使用完整功能。",
        "查看安装教程",
      );
      if (result === "查看安装教程") {
        const nodeJsDoc = vscode.Uri.joinPath(
          context.extensionUri,
          "md",
          "nodejs.md",
        );
        vscode.commands.executeCommand("markdown.showPreview", nodeJsDoc);
      }
      return false;
    }
    return true;
  } catch (error) {
    showErrorMessage(`检查Node.js环境时发生错误: ${error}`);
    return false;
  }
}

/**
 * 检查Node.js命令是否可用
 * @returns 返回一个Promise，解析为布尔值表示Node.js命令是否可用
 */
async function checkNodeCommand(
  context: vscode.ExtensionContext,
): Promise<boolean> {
  return new Promise((resolve) => {
    const cmd = "node -v";

    exec(cmd, (error, stdout) => {
      if (error) {
        console.error("Node.js command check failed:", error);
        resolve(false);
        return;
      }

      // 解析版本号
      const version = stdout.trim().replace("v", "");
      const majorVersion = parseInt(version.split(".")[0]);

      if (majorVersion < 20) {
        vscode.window
          .showWarningMessage(
            `当前Node.js版本(${version})过低，建议升级到v20或更高版本以获得更好的体验。`,
            "了解更多",
          )
          .then((selection) => {
            if (selection === "了解更多") {
              const nodeJsDoc = vscode.Uri.joinPath(
                context.extensionUri,
                "md",
                "nodejs.md",
              );
              vscode.commands.executeCommand("markdown.showPreview", nodeJsDoc);
            }
          });
      }

      resolve(true);
    });
  });
}
