import * as vscode from "vscode";
import * as cp from "child_process";
import { showErrorMessage } from "../util/vscode/message";
/**
 * 创建一个新的Arena项目。
 * 
 * 此函数引导用户输入项目名称，并使用npx命令创建一个新的Arena项目。
 * 它首先检查工作区是否已打开。
 * 接着，它使用输入的项目名称和npx命令在工作区根目录中创建项目。
 * 如果创建过程成功，它将显示一个成功消息；如果失败，它将显示错误消息。
 */
export default function createProject() {
    // 获取工作区的第一个文件夹的路径。
    const workspaceFolder = vscode.workspace.workspaceFolders?.[0].uri.fsPath;
    // 如果没有找到工作区根目录，显示错误消息并返回。
    if (!workspaceFolder) {
        showErrorMessage('无法找到工作区根目录');
        return;
    }
    
    // 定义使用npx命令创建项目的npx命令和参数。
    const npmCommand = 'npx';
    const args = ['create-arena-project', '.'];
    // 在工作区根目录中.spawn一个子进程来执行npx命令。
    const process = cp.spawn(npmCommand, args, {
        cwd: workspaceFolder,
        shell: true,
        stdio: 'inherit',
    });
    // 处理子进程的错误事件，显示错误消息。
    process.on('error', (err) => {
        showErrorMessage(`执行npx命令时发生错误: ${err}`);
    });
    // 处理子进程的退出事件，根据退出码显示成功或错误消息。
    process.on('exit', (code) => {
        if (code === 0) {
            vscode.window.showInformationMessage('新建Arena项目成功，请链接你的扩展地图');
            vscode.commands.executeCommand('ap.userCenterTool.mapTool');
        } else {
            showErrorMessage('npx create-arena-project . 执行失败，退出码: ' + code);
        }
    });
}

