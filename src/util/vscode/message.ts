
import * as vscode from "vscode";
/**
 * 根据错误类型显示不同的错误信息
 * @param error 错误对象
 */
export function showErrorMessage(error: any): void {
    // 对错误进行分类处理，展示不同的错误信息
    if (error instanceof Error) {
        vscode.window.showErrorMessage(`发生错误：${error.message}`);
    } else if (typeof error === 'string') {
        vscode.window.showErrorMessage(error);
    } else {
        vscode.window.showErrorMessage("发生未知错误");
    }
}

