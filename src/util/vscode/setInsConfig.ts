import * as vscode from "vscode";
export enum ConfigurationItem {
  USER_CENTER_TOOL = "userCenterTool",
  NODEJS_TOOL = "nodeJsTool",
}

export enum ConfigurationKey {
  ACCOUNT_TOKEN = "AccountToken",
  USER_AGNET = "UserAgnet",
  OPEN_MAP = "OpenMap",
  INSTALL_SCRIPT = "InstallScript",
  GAME_ASSETS_SYNC = "GameAssetsSync",
  BOX3_API_TYPE = "Box3APIType",
  ENABLE_HMR_TS_ERROR_POPUP_LOGGING = "EnableHmrTsErrorPopupLogging",
}

export async function setInsConfig(config: string, key: string, value: any) {
  await vscode.workspace
    .getConfiguration(config)
    .update(key, value, vscode.ConfigurationTarget.Global);
}
