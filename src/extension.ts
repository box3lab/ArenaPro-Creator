import * as vscode from "vscode";
import * as path from "path";
import * as box3Command from './importCommand';
import { setVSCodeExtensionContext } from './util/request';
import { setChatjptConfig } from './webView/chatjpt';
import { OutputChannel } from "./util/vscode/output";
import "./util/aiCodeInteraction/functionDecorator";
import { showInformationMessage } from "./util/vscode/message";

/**
 * 扩展激活函数。
 * 当扩展被激活时，VS Code 会调用此函数。激活上下文包含了扩展运行时的环境信息。
 * @param context 扩展的激活上下文，提供了访问扩展生命周期钩子和存储数据的方法。
 */

export async function activate(context: vscode.ExtensionContext) {
 
    vscode.commands.executeCommand('setContext', 'ap.activated', true);

    // 设置 VS Code 扩展上下文，以便后续操作可以使用此上下文。
    setVSCodeExtensionContext(context);

    // 将用户中心工具的订阅项添加到扩展的订阅列表中。
    context.subscriptions.push(box3Command.userCenterTool);
    // 将构建工具的订阅项添加到扩展的订阅列表中。
    context.subscriptions.push(box3Command.buildTool);

    // 监听当前活动的文本编辑器的变化
    context.subscriptions.push(vscode.window.onDidChangeActiveTextEditor(editor => {
        // 当有编辑器被更变时，更新文件路径
        if (editor) {
            box3Command.setFilePath(editor);
        }
    }));

    // 创建输出频道
    context.subscriptions.push(OutputChannel.setOutputChannel("ArenaPro").getInstance().getOutputChannel());

    const chatjptConfig = new box3Command.ChatjptViewModel();
    // 设置 chatjpt 视图对象，以便后续操作可以使用此上下文。
    setChatjptConfig(chatjptConfig);
    //注册Chat吉PT Web视图。
    context.subscriptions.push(vscode.window.registerWebviewViewProvider(box3Command.ChatjptViewModel.viewType, chatjptConfig, { "webviewOptions": { "retainContextWhenHidden": true } }));


    // 注册用户中心工具条显示命令。
    context.subscriptions.push(vscode.commands.registerCommand("ap.userCenterTool.showBar", box3Command.userCenterToolShowBar));

    // 注册用户登录命令。
    context.subscriptions.push(vscode.commands.registerCommand("ap.userCenterTool.accountsLogin", box3Command.login));

    // 注册用户登出命令。
    context.subscriptions.push(vscode.commands.registerCommand("ap.userCenterTool.accountsLogout", box3Command.logout));

    // 注册评论我的命令。
    context.subscriptions.push(vscode.commands.registerCommand("ap.userCenterTool.comment", box3Command.selectBox3Comment));

    // 注册系统评论命令。
    context.subscriptions.push(vscode.commands.registerCommand("ap.userCenterTool.sysComment", box3Command.selectBox3SysComment));


    // 注册API插件帮助文档查看命令。
    context.subscriptions.push(vscode.commands.registerCommand("ap.userCenterTool.help", () => {
        vscode.env.openExternal(vscode.Uri.parse('https://www.yuque.com/box3lab/api'));
    }));


    // 注册地图运行命令。
    context.subscriptions.push(vscode.commands.registerCommand("ap.userCenterTool.showMap", box3Command.box3MapView));

    // 注册地图链接配置命令。
    context.subscriptions.push(vscode.commands.registerCommand("ap.file.mapTool", box3Command.selectBox3Map));

    // 注册编译并上传命令。
    context.subscriptions.push(vscode.commands.registerCommand("ap.file.upload", box3Command.buildNUpload));

    // 注册创建Arena项目命令。
    context.subscriptions.push(vscode.commands.registerCommand("ap.file.createProject", box3Command.createProject));

    // 注册手动触发更新神岛d.ts命令。
    context.subscriptions.push(vscode.commands.registerCommand("ap.file.checkDts", () => {
        box3Command.checkDts(true);
    }));


    // 注册游玩地图数据查看命令。
    context.subscriptions.push(vscode.commands.registerCommand("ap.map.playData", box3Command.selectBox3PlayMap));

    // 注册打开Chat吉PT对话日志命令。
    context.subscriptions.push(vscode.commands.registerCommand("ap.chatjpt.history", box3Command.chatjptLogView));

    // 注册Chat吉PT修复命令。
    context.subscriptions.push(vscode.commands.registerCommand("ap.chatjpt.quickFix", (text, fix) => {
        box3Command.sendCodeToAi(fix, 90, text);
    }));

    // 添加一个代码动作提供者到上下文订阅中，用于在 TypeScript 文件中提供自定义的代码修复和优化建议。
    context.subscriptions.push(vscode.languages.registerCodeActionsProvider({ scheme: 'file', language: 'typescript' }, new box3Command.MyCodeActionProvider));

    // 注册命令以触发与AI的交互，用于代码相关操作。
    // 这些命令提供了与AI进行代码理解、生成、优化等交互的功能。
    context.subscriptions.push(vscode.commands.registerCommand("ap.chatjpt.code.debug", () => box3Command.sendCodeToAi('代码Debug', 1)));
    context.subscriptions.push(vscode.commands.registerCommand("ap.chatjpt.code.optimization", () => box3Command.sendCodeToAi('优化重构', 2)));
    context.subscriptions.push(vscode.commands.registerCommand("ap.chatjpt.code.explainDetail", () => box3Command.sendCodeToAi('详细解释', 3)));
    context.subscriptions.push(vscode.commands.registerCommand("ap.chatjpt.code.commentGeneration", () => box3Command.sendCodeToAi('注释生成', 6)));
    context.subscriptions.push(vscode.commands.registerCommand("ap.chatjpt.code.naturalLanguageGenerates", () => box3Command.sendCodeToAi('自然语言生成', 5)));
    context.subscriptions.push(vscode.commands.registerCommand("ap.chatjpt.code.APIdetailedExplanationsAndExamples", () => box3Command.sendCodeToAi('API详细解释和示例', 8)));
    context.subscriptions.push(vscode.commands.registerCommand("ap.chatjpt.code.generateInspirationAndCreativity", () => box3Command.sendCodeToAi('衍生更多灵感和创意', 9)));
    context.subscriptions.push(vscode.commands.registerCommand("ap.chatjpt.code.splitKnowledge", () => box3Command.sendCodeToAi('拆分知识点并命题', 10)));
    context.subscriptions.push(vscode.commands.registerCommand("ap.chatjpt.git", () => box3Command.showGitBar()));
    context.subscriptions.push(vscode.commands.registerCommand("ap.chatjpt.code.fastFunction", () => box3Command.highlightFunction()));

    
}
/**
 * 扩展停用函数。
 * 当扩展被停用时，VS Code 会调用此函数。此函数通常用于清理资源。
 */
export function deactivate() { }


/**
 * 监听VSCode工作区配置的变化。
 * 当用户中心工具的账户令牌配置发生变化时，触发重新登录操作。
 * 
 * @param event 配置更改事件对象，包含更改的详细信息。
 */
vscode.workspace.onDidChangeConfiguration(event => {
    // 检查是否影响了用户中心工具的账户令牌配置
    if (event.affectsConfiguration('userCenterTool.AccountToken')) {
        // 如果配置更改影响了账户令牌，则调用登录命令
        box3Command.login();
    }
});









