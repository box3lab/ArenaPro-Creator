
import * as vscode from "vscode";
import { showErrorMessage } from "./message";
import path from 'path';
export default function getFilePath(name:string): string | null {
    if (!vscode.workspace.workspaceFolders || vscode.workspace.workspaceFolders.length === 0) {
        showErrorMessage('请在工作区中打开至少一个文件夹。');
        return null;
    }
    const workspaceFolder = vscode.workspace.workspaceFolders[0].uri.fsPath;
    return path.join(workspaceFolder, name);
}
