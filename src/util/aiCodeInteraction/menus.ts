import * as vscode from 'vscode';
import { showErrorMessage, showInformationMessage } from "../vscode/message";
import { userDataToChat, chatjptConfig } from "../../webView/chatjpt";
import { arenaErrorMsg } from "../vscode/errorMsg";


export function insertTextAtSelection(editor: vscode.TextEditor): string {
    const selections = editor.selections;
    let text = '';
    for (const selection of selections) {
        const start = selection.start;
        const end = selection.end;
        text += editor.document.getText(new vscode.Range(start, end));
    }
    return text;
}

export default function sendCodeToAi(label: string, type: number, auxiliaryText?: string): void {
    if (chatjptConfig && chatjptConfig.view) {

    } else {
        showInformationMessage('请先手动激活Chat吉PT对话界面，再使用本功能。');
        return;
    }
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
        return;
    }
    let text = insertTextAtSelection(editor);
    if (auxiliaryText || text && text.length > 0) {
        if (auxiliaryText) {
            text = auxiliaryText;
        }
        const data = userDataToChat();
        if (data && chatjptConfig) {
            try {
                chatjptConfig.view.show(true);
            } catch (error) {
                showInformationMessage('请先手动激活Chat吉PT对话界面，再使用本功能。');
                return;
            }

            chatjptConfig.view.webview.postMessage(
                {
                    type: 'postFastChat',
                    labelChat: label,
                    typeChat: type,
                    text: text,
                    nickname: data.userData.nickname,
                    avatar: data.userData.avatar,
                    userId: data.userData.userId,
                    accountToken: data.auth,
                    userAgnet: data.ua,
                }
            );
        } else {
            showErrorMessage(arenaErrorMsg.LOG_IN_TO_THE_SHINJIMA_ACCOUNT);
        }
    } else {
        showInformationMessage('请选至少一段代码片段');
    }
}
