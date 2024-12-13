import * as vscode from "vscode";
import { login, logout } from "@ap/user/accountsLogin";
import { setAPIType } from "@ap/util/request";
import { setFilePath } from '@ap/util/vscode/getFilePath';
import path from "path";
import { showWarningMessage } from "@ap/util/vscode/message";
import { setHMRToolStatus } from "./tools/hmr";
export function onAllEvents(context: vscode.ExtensionContext): void {

    //监听设置文件配置变化
    context.subscriptions.push(vscode.workspace.onDidChangeConfiguration(event => {
        // 检查是否影响了用户中心工具的账户令牌配置
        if (event.affectsConfiguration('userCenterTool.AccountToken') || event.affectsConfiguration('userCenterTool.UserAgnet')) {
            login();
        }
        // 检查是否影响了平台环境配置
        if (event.affectsConfiguration('nodeJsTool.Box3APIType')) {
            setAPIType();
            logout();
        }
    }));

    // 监听当前活动的文本编辑器变化
    context.subscriptions.push(vscode.window.onDidChangeActiveTextEditor(event => {
        // 当有编辑器被更变时，更新文件路径
        if (event) {
            setFilePath(event).then(() => {
                setHMRToolStatus();
            });
        }
    }));

    // 监听当前活动的文本编辑器保存时
    context.subscriptions.push(vscode.workspace.onDidSaveTextDocument((document: vscode.TextDocument) => {
        const fileName = path.basename(document.uri.fsPath);
        if (fileName === 'GameAPI.d.ts' || fileName === 'ClientAPI.d.ts' || fileName === 'dao3-ap.code-snippets') {
            showWarningMessage("请勿手动修改" + fileName + "，因插件具有自动检测更新机制，发现差异将拉取云端文件并覆盖本地文件。");
        };
    }));


    // //监听文本编辑器的选择变化。
    // context.subscriptions.push(vscode.window.onDidChangeTextEditorSelection(event => {
    //     //Chatjpt函数装饰器检测
    //     onChatjptFunctionDecorator(event);
    // }));

}