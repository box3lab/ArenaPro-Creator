import * as vscode from "vscode";
import { login, logout } from "@ap/user/accountsLogin";
import { setAPIType } from "@ap/util/request";
import { setFilePath } from "@ap/util/vscode/getFilePath";
import path from "path";
import { showWarningMessage } from "@ap/util/vscode/message";
import { setHMRToolStatus } from "@ap/tools/hmr";
import {
  setMapStorageValue,
  warmDataStorageConfig,
} from "@ap/user/map/setMapStorage";
import { getMapStorageList, validJson } from "@ap/user/map/getMapStorage";
import {
  CommandId,
  commandToSetting,
  storageMapTreeDataProvider,
} from "@ap/command";
import { getESCCfg, insertComponent } from "@ap/util/mapFile/componentPresets";
import { mcpServer } from "./tools/mcp";

export function onAllEvents(context: vscode.ExtensionContext): void {
  // 监听文件创建事件
  context.subscriptions.push(
    vscode.workspace.onDidCreateFiles(async (event) => {
      const ecsCfg = await getESCCfg();
      if (ecsCfg.client || ecsCfg.server) {
        event.files.forEach(async (fileUri) => {
          insertComponent(fileUri, ecsCfg);
        });
      }
    })
  );

  //监听设置文件配置变化
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration((event) => {
      // 检查是否影响了用户中心工具的账户令牌配置
      if (
        event.affectsConfiguration("userCenterTool.AccountToken") ||
        event.affectsConfiguration("userCenterTool.UserAgnet")
      ) {
        login();
      }
      // 检查是否影响了平台环境配置
      if (event.affectsConfiguration("nodeJsTool.Box3APIType")) {
        setAPIType();
        logout();
      }
    })
  );

  // 监听当前活动的文本编辑器变化
  context.subscriptions.push(
    vscode.window.onDidChangeActiveTextEditor((event) => {
      // 当有编辑器被更变时，更新文件路径
      if (event) {
        setFilePath(event).then(() => {
          setHMRToolStatus();
        });
      }
    })
  );

  // 监听当前活动的文本编辑器保存时
  context.subscriptions.push(
    vscode.workspace.onDidSaveTextDocument(
      async (document: vscode.TextDocument) => {
        const fileName = path.basename(document.uri.fsPath);
        if (
          fileName === "GameAPI.d.ts" ||
          fileName === "ClientAPI.d.ts" ||
          fileName === "dao3-ap.code-snippets"
        ) {
          showWarningMessage(
            "请勿手动修改" +
              fileName +
              "，因插件具有自动检测更新机制，发现差异将拉取云端文件并覆盖本地文件。"
          );
        }
        if (
          fileName === "GameAssets.d.ts" ||
          fileName === "dao3-GameAssets.code-snippets"
        ) {
          showWarningMessage(
            "请勿手动修改" + fileName + "，避免资源与地图不同步可能导致的错误。"
          );
        }
        if (fileName.includes("Arena数据空间")) {
          if (!warmDataStorageConfig()) {
            return;
          }
          const regex = /^(.*?) - (.*)$/;
          const match = fileName.match(regex);
          if (match && match[1]) {
            await setMapStorageValue({
              key: match[1],
              value: validJson(document.getText()),
            });
            await getMapStorageList();
            storageMapTreeDataProvider.refresh();
          }
        }
      }
    )
  );
}

/**
 * 注册命令
 * @param command 命令名称
 * @param callback 回调函数
 * @returns 注册的命令
 */
export function registerCommand(
  command: string,
  callback: (...args: any[]) => any,
  thisArg?: any
) {
  if (command === CommandId.userCenterTool_accountsLogin) {
    mcpServer.tool(command, () => {
      vscode.commands.executeCommand(
        CommandId.ap_openSettings,
        commandToSetting.get(CommandId.userCenterTool_accountsLogin)
      );
      return {
        content: [{ type: "text", text: "已打开登录配置界面" }],
      };
    });
  } else if (command === CommandId.file_nodeJs_setting) {
    mcpServer.tool(command, () => {
      vscode.commands.executeCommand(
        CommandId.ap_openSettings,
        commandToSetting.get(CommandId.file_nodeJs_setting)
      );
      return {
        content: [{ type: "text", text: "已打开NodeJs配置界面" }],
      };
    });
  } else if (command === CommandId.chatjpt_setting) {
    mcpServer.tool(command, () => {
      vscode.commands.executeCommand(
        CommandId.ap_openSettings,
        commandToSetting.get(CommandId.chatjpt_setting)
      );
      return {
        content: [{ type: "text", text: "已打开ChatJPT配置界面" }],
      };
    });
  }
  mcpServer.tool(command, {}, async (extra: any) => {
    const result = await callback(...(extra?.args || []));
    return {
      content: [
        { type: "text", text: result ? JSON.stringify(result) : "执行完成" },
      ],
    };
  });
  return vscode.commands.registerCommand(command, callback, thisArg);
}
