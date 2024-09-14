import * as vscode from 'vscode';
// 命令执行函数
export default function openAndWriteTextDocument(option: { language: string, content: string, viewColumn: vscode.ViewColumn }) {
    // 创建一个新文件
    vscode.workspace.openTextDocument({ language: option.language }).then(doc => {
        // 显示新创建的文档
        vscode.window.showTextDocument(doc, option.viewColumn).then(editor => {
            // 在文件开头插入文本
            editor.edit(editBuilder => {
                editBuilder.insert(new vscode.Position(0, 0), option.content);
            });
            vscode.commands.executeCommand("editor.action.formatDocument");
        });
    });
}