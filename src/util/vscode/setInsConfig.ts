
import * as vscode from 'vscode';
export enum ConfigurationItem {
    USER_CENTER_TOOL = 'userCenterTool',
}

export enum ConfigurationKey {
    ACCOUNT_TOKEN = 'AccountToken',
    USER_AGNET = 'UserAgnet',
    INSTALL_SCRIPT = 'InstallScript',
    CHATJPT_SHORTCUT_CODE = 'ChatjptShortcutCode',
}

export function setInsConfig(config: string, key: string, value: any) {
    vscode.workspace.getConfiguration(config).update(key, value, vscode.ConfigurationTarget.Global);
}

