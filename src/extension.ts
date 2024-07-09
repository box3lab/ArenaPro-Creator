import * as vscode from "vscode";
import * as box3Command from './importCommand';
import { setVSCodeExtensionContext } from './util/request';

/**
 * 扩展激活函数。
 * 当扩展被激活时，VS Code 会调用此函数。激活上下文包含了扩展运行时的环境信息。
 * @param context 扩展的激活上下文，提供了访问扩展生命周期钩子和存储数据的方法。
 */
export function activate(context: vscode.ExtensionContext) {


    // 设置 VS Code 扩展上下文，以便后续操作可以使用此上下文。
    setVSCodeExtensionContext(context);

    // 将用户中心工具的订阅项添加到扩展的订阅列表中。
    context.subscriptions.push(box3Command.userCenterTool);



    //注册激活插件命令。
    context.subscriptions.push(vscode.commands.registerCommand("ap.activation", () => {

    }));

    // 注册用户中心工具条显示命令。
    context.subscriptions.push(vscode.commands.registerCommand("ap.userCenterTool.showBar", box3Command.userCenterToolShowBar));

    // 注册用户登录命令。
    context.subscriptions.push(vscode.commands.registerCommand("ap.userCenterTool.accountsLogin", box3Command.login));

    // 注册用户登出命令。
    context.subscriptions.push(vscode.commands.registerCommand("ap.userCenterTool.accountsLogout", box3Command.logout));

    // 注册插件帮助文档查看命令。
    context.subscriptions.push(vscode.commands.registerCommand("ap.userCenterTool.help", () => {
        vscode.env.openExternal(vscode.Uri.parse('https://www.yuque.com/box3lab/api'));
    }));

    // 注册地图运行命令。
    context.subscriptions.push(vscode.commands.registerCommand("ap.userCenterTool.showMap", box3Command.box3MapView));

    // 注册地图链接配置命令。
    context.subscriptions.push(vscode.commands.registerCommand("ap.userCenterTool.mapTool", box3Command.selectBox3Map));

    // 注册编译并上传命令。
    context.subscriptions.push(vscode.commands.registerCommand("ap.userCenterTool.upload", box3Command.buildNUpload));

    // 注册文件资源管理器右键菜单的“创建项目”命令
    context.subscriptions.push(vscode.commands.registerCommand("ap.userCenterTool.createProject",
        (filepath) => box3Command.createSkeleton(context, filepath)
    ));

    // 注册json schema提供者
    box3Command.jsonProvier(context);
}
/**
 * 扩展停用函数。
 * 当扩展被停用时，VS Code 会调用此函数。此函数通常用于清理资源。
 */
export function deactivate() { }
