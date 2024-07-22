import * as vscode from "vscode";
import { showErrorMessage, showInformationMessage } from "./message";
import { arenaErrorMsg } from "./errorMsg";
import { buildTool } from "../../user/userCenterTool";
/**
 * 初始化工作区项的数组。
 * @type {vscode.QuickPickItem[]}
 */
let workspaceItems: vscode.QuickPickItem[] = [];

/**
 * 异步选择工作区。
 * @returns {Promise<string | null>} 返回选定的工作区路径或null。
 */
export default async function selectWorkspace(isHandPath?: boolean): Promise<string | null> {
    // 获取当前打开的工作区文件夹
    const workspaceFolders = vscode.workspace.workspaceFolders;
    // 如果没有打开的工作区文件夹，则显示错误消息并返回null
    if (!workspaceFolders || workspaceFolders.length === 0) {
        showErrorMessage(arenaErrorMsg.OPEN_WORKSPACE);
        return null;
    }
    // 重置工作区项数组
    workspaceItems = [];
    // 如果有多个工作区文件夹，则为每个文件夹创建一个工作区项
    if (workspaceFolders.length > 1) {
        for (const folder of workspaceFolders) {
            workspaceItems.push({
                label: folder.name,
                detail: folder.uri.fsPath,
            });
        }
        // 显示快速选择菜单，让用户选择工作区
        const path = await quickWorkspace();
        if (isHandPath) {
            showInformationMessage('当前项目更目录已设置为：' + path);
        }
        return path;
    } else {
        if (isHandPath) {
            showInformationMessage('当前只有一个根目录，已自动设置为：' + workspaceFolders[0].uri.fsPath);
        }
        setBuileTool(workspaceFolders[0].name);
        // 如果只有一个工作区文件夹，则直接返回其路径
        return workspaceFolders[0].uri.fsPath;
    }
}

/**
 * 快速选择工作区。
 * @returns {Promise<string | null>} 返回选定的工作区路径或null。
 */
async function quickWorkspace(): Promise<string | null> {
    try {
        // 显示快速选择菜单，让用户选择工作区项
        const selectedOption = await vscode.window.showQuickPick(workspaceItems, {
            title: 'ArenaPro：检测到有多个根目录，选择本次处理的工作区',
            matchOnDescription: true,
            canPickMany: false,
        });
        // 如果用户选择了工作区项，并且该项有详细信息（即文件夹路径）
        if (selectedOption && selectedOption.detail) {
            setBuileTool(selectedOption.label);
            return selectedOption.detail;
        }
    } catch (error) {
        // 如果在选择过程中发生错误，则显示错误消息并返回null
        showErrorMessage(`选择操作遇到错误: ${error}`);
        return null;
    }
    return null;
};

function setBuileTool(text: string) {
    buildTool.text = '$(arena-build-icon) 构建Arena-Ts（' + text + '）';
}