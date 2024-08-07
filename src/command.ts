import * as vscode from "vscode";
import selectBox3Map from './user/map/getMapList';
import { userCenterToolShowBar } from './user/userCenterTool';
import { login, logout } from './user/accountsLogin';
import box3MapView from './webView/dao3map';
import selectBox3PlayMap from './user/map/getPlayMap';
import { buildNUpload } from './tools/compile';
import createProject from './util/createProject';
import checkDts from './util/checkDts';
import selectBox3Comment from './user/message/getCommentList';
import selectBox3SysComment from './user/message/getSysMsgList';
import chatjptLogView from './webView/chatjptLog';
import sendCodeToAi from './util/aiCodeInteraction/menus';
import { showGitBar } from './util/aiCodeInteraction/gitMenu';
import { ChatjptFunctionProvider, highlightCodeLinesFunction } from './util/aiCodeInteraction/functionDecorator';
import { dao3CfgProvider } from './util/dao3CfgQuick';
import { ChatjptCodeActionProvider } from "./util/aiCodeInteraction/quickFix";
import { setChatjptConfig, ChatjptViewModel } from './webView/chatjpt';
import { OutputChannel } from "./util/vscode/output";
import { queryAPI } from "./user/queryAPI";
/**
 * 命令标识符枚举，用于定义和识别不同的操作命令。
 * 每个命令标识符代表一个特定的操作或功能，通过这些标识符可以触发相应的操作。
 */
export enum CommandId {
    // 插件激活管理
    ap_activated = "ap.activated",
    // ──── 用户中心工具 ───────────────────────────────────────────
    // 显示用户管理选择框
    userCenterTool_showBar = "ap.userCenterTool.showBar",
    // 神岛账号登录
    userCenterTool_accountsLogin = "ap.userCenterTool.accountsLogin",
    // 神岛账号登出
    userCenterTool_accountsLogout = "ap.userCenterTool.accountsLogout",
    // 账号评论我的
    userCenterTool_comment = "ap.userCenterTool.comment",
    // 账户系统评论
    userCenterTool_sysComment = "ap.userCenterTool.sysComment",
    // 神岛API文档
    userCenterTool_help = "ap.userCenterTool.help",

    // ──── 项目文件工具 ───────────────────────────────────────────
    // 配置该项目至扩展地图，打开选择框
    file_mapTool = "ap.file.mapTool",
    // 上传Ts项目并打包
    file_buildNUpload = "ap.file.buildNUpload",
    // 创建Ts脚手架
    file_createProject = "ap.file.createProject",
    // 检查项目d.ts文件版本
    file_checkDts = "ap.file.checkDts",

    // ──── 地图查看工具 ───────────────────────────────────────────
    // 显示该地图项目创作端
    map_showMap = "ap.map.showMap",
    // 查看该项目游玩数据
    map_playData = "ap.map.playData",

    // ──── Chat吉PT AI工具 ───────────────────────────────────────────
    // 激活并显示Chatjpt窗口
    chatjpt_workbench = "workbench.view.extension.chatjpt",
    // 激活快速询问功能
    chatjpt_fastFunction_activated = "ap.chatjpt.code.fastFunction.activated",
    // 查看Chat吉PT对话日志
    chatjpt_history = "ap.chatjpt.history",
    // 快速修复代码
    chatjpt_quickFix = "ap.chatjpt.code.quickFix",
    // Debug代码
    chatjpt_debug = "ap.chatjpt.code.debug",
    // 优化重构
    chatjpt_optimization = "ap.chatjpt.code.optimization",
    // 详细解释
    chatjpt_explainDetail = "ap.chatjpt.code.explainDetail",
    // 注释生成
    chatjpt_commentGeneration = "ap.chatjpt.code.commentGeneration",
    // 自然语言生成
    chatjpt_naturalLanguageGenerates = "ap.chatjpt.code.naturalLanguageGenerates",
    // API详细解释和示例
    chatjpt_APIdetailedExplanationsAndExamples = "ap.chatjpt.code.APIdetailedExplanationsAndExamples",
    // 衍生更多灵感和创意
    chatjpt_generateInspirationAndCreativity = "ap.chatjpt.code.generateInspirationAndCreativity",
    // 拆分知识点并命题
    chatjpt_splitKnowledge = "ap.chatjpt.code.splitKnowledge",
    // 快速选择代码
    chatjpt_fastFunction = "ap.chatjpt.code.fastFunction",
    // 快速查询指定API
    chatjpt_queryAPI = "ap.userCenterTool.queryAPI",
    // 注释生成
    chatjpt_git = "ap.chatjpt.git",
    

}


/**
 * 注册所有扩展命令到VS Code。
 * @param context VS Code扩展上下文，用于管理扩展的生命周期和订阅事件。
 */
export function registerAllCommands(context: vscode.ExtensionContext): void {


    context.subscriptions.push(vscode.commands.registerCommand(CommandId.userCenterTool_accountsLogout, logout));
    context.subscriptions.push(vscode.commands.registerCommand(CommandId.userCenterTool_comment, selectBox3Comment));
    context.subscriptions.push(vscode.commands.registerCommand(CommandId.userCenterTool_sysComment, selectBox3SysComment));
    context.subscriptions.push(vscode.commands.registerCommand(CommandId.userCenterTool_showBar, userCenterToolShowBar));
    context.subscriptions.push(vscode.commands.registerCommand(CommandId.userCenterTool_accountsLogin, login));
    context.subscriptions.push(vscode.commands.registerCommand(CommandId.chatjpt_queryAPI, queryAPI));

    // 注册帮助命令，打开在线文档。
    context.subscriptions.push(vscode.commands.registerCommand(CommandId.userCenterTool_help, () => {
        vscode.env.openExternal(vscode.Uri.parse('https://www.yuque.com/box3lab/api'));
    }));

    // 注册地图相关命令。
    context.subscriptions.push(vscode.commands.registerCommand(CommandId.map_showMap, box3MapView));
    context.subscriptions.push(vscode.commands.registerCommand(CommandId.map_playData, selectBox3PlayMap));

    // 注册文件相关命令。
    context.subscriptions.push(vscode.commands.registerCommand(CommandId.file_checkDts, () => checkDts(true)));
    context.subscriptions.push(vscode.commands.registerCommand(CommandId.file_createProject, createProject));
    context.subscriptions.push(vscode.commands.registerCommand(CommandId.file_buildNUpload, buildNUpload));
    context.subscriptions.push(vscode.commands.registerCommand(CommandId.file_mapTool, selectBox3Map));

    // 注册聊天机器人相关命令。
    context.subscriptions.push(vscode.commands.registerCommand(CommandId.chatjpt_history, chatjptLogView));
    context.subscriptions.push(vscode.commands.registerCommand(CommandId.chatjpt_debug, () => sendCodeToAi('代码Debug', 1)));
    context.subscriptions.push(vscode.commands.registerCommand(CommandId.chatjpt_optimization, () => sendCodeToAi('优化重构', 2)));
    context.subscriptions.push(vscode.commands.registerCommand(CommandId.chatjpt_explainDetail, () => sendCodeToAi('详细解释', 3)));
    context.subscriptions.push(vscode.commands.registerCommand(CommandId.chatjpt_commentGeneration, () => sendCodeToAi('注释生成', 6)));
    context.subscriptions.push(vscode.commands.registerCommand(CommandId.chatjpt_naturalLanguageGenerates, () => sendCodeToAi('自然语言生成', 5)));
    context.subscriptions.push(vscode.commands.registerCommand(CommandId.chatjpt_APIdetailedExplanationsAndExamples, () => sendCodeToAi('API详细解释和示例', 8)));
    context.subscriptions.push(vscode.commands.registerCommand(CommandId.chatjpt_generateInspirationAndCreativity, () => sendCodeToAi('衍生更多灵感和创意', 9)));
    context.subscriptions.push(vscode.commands.registerCommand(CommandId.chatjpt_splitKnowledge, () => sendCodeToAi('拆分知识点并命题', 10)));
    context.subscriptions.push(vscode.commands.registerCommand(CommandId.chatjpt_git, showGitBar));
    context.subscriptions.push(vscode.commands.registerCommand(CommandId.chatjpt_fastFunction, highlightCodeLinesFunction));
    context.subscriptions.push(vscode.commands.registerCommand(CommandId.chatjpt_quickFix, (text, fix) => { sendCodeToAi(fix, 90, text); }));
}

// 通过此函数执行所有已注册的命令。
export function executeAllCommands(): void {
    // 激活扩展的特定上下文状态。
    vscode.commands.executeCommand('setContext', CommandId.ap_activated, true);
}

/**
 * 注册所有操作。
 * @param context VS Code扩展上下文，用于管理扩展的生命周期和订阅事件。
 */
export function registerAllActions(context: vscode.ExtensionContext): void {
    const chatjptConfig = new ChatjptViewModel();
    // 设置 chatjpt 视图对象，以便后续操作可以使用此上下文。
    setChatjptConfig(chatjptConfig);
    //注册Chat吉PT Web视图。
    context.subscriptions.push(vscode.window.registerWebviewViewProvider(ChatjptViewModel.viewType, chatjptConfig, { "webviewOptions": { "retainContextWhenHidden": true } }));

    //注册Chatjpt函数快速选择功能
    context.subscriptions.push(vscode.languages.registerCodeLensProvider({ scheme: 'file', language: 'typescript' }, new ChatjptFunctionProvider()));

    //注册daoCfg快速配置功能
    context.subscriptions.push(vscode.languages.registerCodeLensProvider({ scheme: 'file', language: 'json' }, new dao3CfgProvider()));

    // 将代码动作提供者注册到VS Code的代码动作系统中。
    context.subscriptions.push(vscode.languages.registerCodeActionsProvider({ scheme: 'file', language: 'typescript' }, new ChatjptCodeActionProvider));

    // 创建输出频道
    context.subscriptions.push(OutputChannel.setOutputChannel("ArenaPro").getInstance().getOutputChannel());
}



// 扩展QuickPickItem接口以包含自定义的command字段
interface ExtendedQuickPickItem extends vscode.QuickPickItem {
    command: string; // 方便选择该项时调用命令
}

// 工具条项目定义分离出来，便于管理和可能的扩展
export const userCenterToolItems: ExtendedQuickPickItem[] = [
    {
        label: "$(accounts-view-bar-icon) 登录神岛账号",
        description: "",
        command: CommandId.userCenterTool_accountsLogin
    },
    {
        label: "------快捷功能------",
        command: ""
    },
    {
        label: "$(comments-view-icon) 评论我的",
        description: "",
        command: CommandId.userCenterTool_comment
    },
    {
        label: "$(comment-add) 系统评论",
        description: "",
        command: CommandId.userCenterTool_sysComment
    },
    {
        label: "------其他功能------",
        command: ""
    },
    {
        label: "$(notebook) 神岛API文档",
        description: "",
        command: CommandId.userCenterTool_help
    },
    {
        label: "$(log-out) 退出登录",
        description: "",
        command: CommandId.userCenterTool_accountsLogout
    },

];
