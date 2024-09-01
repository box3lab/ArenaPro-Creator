import * as vscode from "vscode";
import selectBox3Map, { selectBox3MapExpandDetail } from './user/map/getMapList';
import { userCenterToolShowBar } from './user/userCenterTool';
import { login, logout } from './user/accountsLogin';
import box3MapView from './webView/dao3map';
import selectBox3PlayMap from './user/map/getPlayMap';
import { buildNUpload } from './tools/compile';
import createProject from './util/mapFile/createProject';
import checkDts from './util/mapFile/checkDts';
import selectBox3Comment from './user/message/getCommentList';
import selectBox3SysComment from './user/message/getSysMsgList';
import chatjptLogView from './webView/chatjptLog';
import sendCodeToAi from './util/aiCodeInteraction/menus';
import { showGitBar } from './util/aiCodeInteraction/gitMenu';
import { ChatjptFunctionProvider, highlightCodeLinesFunction } from './util/aiCodeInteraction/functionDecorator';
import { dao3CfgProvider } from './util/mapFile/dao3CfgQuick';
import { ChatjptCodeActionProvider } from "./util/aiCodeInteraction/quickFix";
import { setChatjptConfig, ChatjptViewModel } from './webView/chatjpt';
import { OutputChannel } from "./util/vscode/output";
import { ConfigurationItem } from "./util/vscode/setInsConfig";
import { outputAndUpdateShowBar } from "./util/mapFile/setOutputAndUpdate";
import MapTreeDataProvider from "./util/mapFile/tree/expandMap";
import TempChatPlayMapTreeDataProvider from "./util/mapFile/tree/tempChatPlayMap";
import ModelsMapTreeDataProvider from "./util/mapFile/tree/modelsMap";
import PhotoMapTreeDataProvider from "./util/mapFile/tree/photoMap";
import selectBox3MapModelDetail from "./user/map/getMapModelList";
import selectBox3MapPhotoDetail from "./user/map/getMapPhotoList";
import selectBox3MapTempChatDetail from "./user/map/getTempChatMapList";

import openFileSelected from "./user/map/uploadFile";
import { setBox3MapPhoto } from "./user/map/setMapData";

const mapTreeDataProvider = new MapTreeDataProvider();
const modelsMapTreeDataProvider = new ModelsMapTreeDataProvider();
const photoMapTreeDataProvider = new PhotoMapTreeDataProvider();
const tempChatPlayMapTreeDataProvider = new TempChatPlayMapTreeDataProvider("play");
const tempChatEditMapTreeDataProvider = new TempChatPlayMapTreeDataProvider("edit");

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
    // 配置该输出上传指定文件名称，打开选择框
    file_outputName = "ap.file.outputName",
    // 配置该项目至扩展地图，打开选择框
    file_mapTool = "ap.file.mapTool",
    // 上传Ts项目并打包
    file_buildNUpload = "ap.file.buildNUpload",
    // 创建Ts脚手架
    file_createProject = "ap.file.createProject",
    // 检查项目d.ts文件版本
    file_checkDts = "ap.file.checkDts",
    // 调起NodeJs相关设置界面
    file_nodeJs_setting = "ap.file.nodeJs.setting",
    // ──── 地图查看工具 ───────────────────────────────────────────
    // 显示该地图项目创作端
    map_showMap = "ap.map.showMap",
    // 查看该项目游玩数据
    map_playData = "ap.map.playData",
    // 刷新扩展地图树视图
    map_treeDataMapRefresh = "ap.map.treeDataMapRefresh",
    // 刷新Arena模型树视图
    map_treeDataMapModelsRefresh = "ap.map.treeDataMapModelsRefresh",
    // 刷新Arena图片树视图
    map_treeDataMapPhotoRefresh = "ap.map.treeDataMapPhotoRefresh",
    // 刷新Arena图片临时聊天频道[游玩端]视图
    map_treeDataMapTempChatPlayRefresh = "ap.map.treeDataMapTempChatPlayRefresh",
    // 刷新Arena图片临时聊天频道[创作端]视图
    map_treeDataMapTempChatEditRefresh = "ap.map.treeDataMapTempChatEditRefresh",
    // Arena扩展地图树处理
    map_treeDataExpandMapUpload = "ap.map.treeDataExpandMapUpload",
    // Arena模型树处理
    map_selectBox3MapModelDetail = "ap.map.selectBox3MapModelDetail",
    // Arena图片树处理
    map_selectBox3MapPhotoDetail = "ap.map.selectBox3MapPhotoDetail",
    // Arena图片上传处理
    map_treeDataMapPhotoUpload = "ap.map.treeDataMapPhotoUpload",
    // Arena临时频道树处理
    map_selectBox3MapTempChatDetail = "ap.map.selectBox3MapTempChatDetail",

    // ──── Chat吉PT AI工具 ───────────────────────────────────────────
    // 激活并显示Chatjpt窗口
    chatjpt_workbench = "workbench.view.extension.chatjpt",
    // 激活快速询问功能
    chatjpt_fastFunction_activated = "ap.chatjpt.code.fastFunction.activated",
    // 调起Chat吉PT设置界面
    chatjpt_setting = "ap.chatjpt.setting",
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
    // 注释生成
    chatjpt_git = "ap.chatjpt.git",


}


/**
 * 注册所有扩展命令到VS Code。
 * @param context VS Code扩展上下文，用于管理扩展的生命周期和订阅事件。
 */
export function registerAllCommands(context: vscode.ExtensionContext): void {
    const registerCommand = vscode.commands.registerCommand;
    context.subscriptions.push(
        registerCommand(CommandId.userCenterTool_accountsLogout, logout),
        registerCommand(CommandId.userCenterTool_comment, selectBox3Comment),
        registerCommand(CommandId.userCenterTool_sysComment, selectBox3SysComment),
        registerCommand(CommandId.userCenterTool_showBar, userCenterToolShowBar),
        registerCommand(CommandId.userCenterTool_accountsLogin, login),

        // 注册帮助命令，打开在线文档。
        registerCommand(CommandId.userCenterTool_help, () => {
            vscode.env.openExternal(vscode.Uri.parse('https://www.yuque.com/box3lab/api'));
        }),

        // 注册地图相关命令。
        registerCommand(CommandId.map_showMap, box3MapView),
        registerCommand(CommandId.map_playData, selectBox3PlayMap),
        registerCommand(CommandId.map_treeDataMapRefresh, () => {
            mapTreeDataProvider.refresh();
        }),
        registerCommand(CommandId.map_treeDataMapModelsRefresh, () => {
            modelsMapTreeDataProvider.refresh();
        }),
        registerCommand(CommandId.map_treeDataMapPhotoRefresh, () => {
            photoMapTreeDataProvider.refresh();
        }),
        registerCommand(CommandId.map_treeDataMapTempChatPlayRefresh, () => {
            tempChatPlayMapTreeDataProvider.refresh();
        }),
        registerCommand(CommandId.map_treeDataMapTempChatEditRefresh, () => {
            tempChatEditMapTreeDataProvider.refresh();
        }),

        registerCommand(CommandId.map_treeDataExpandMapUpload, selectBox3MapExpandDetail),
        registerCommand(CommandId.map_selectBox3MapModelDetail, selectBox3MapModelDetail),
        registerCommand(CommandId.map_selectBox3MapPhotoDetail, selectBox3MapPhotoDetail),
        registerCommand(CommandId.map_selectBox3MapTempChatDetail, selectBox3MapTempChatDetail),

        registerCommand(CommandId.map_treeDataMapPhotoUpload, () => {
            openFileSelected({
                canSelectFiles: true,
                canSelectFolders: false,
                canSelectMany: true,
                title: '选择需上传的图片文件[支持批量上传]',
                openLabel: "上传",
                filters: {
                    '图片文件': ['jfif', 'pjpeg', 'jpg', 'jpeg', 'pjp', 'png']
                }
            }, (v: Record<string, any>) => {
                setBox3MapPhoto(v);
            }, CommandId.map_treeDataMapPhotoRefresh);
        }),

        // 注册文件相关命令。
        registerCommand(CommandId.file_checkDts, () => checkDts(true)),
        registerCommand(CommandId.file_createProject, createProject),
        registerCommand(CommandId.file_buildNUpload, buildNUpload),
        registerCommand(CommandId.file_mapTool, selectBox3Map),
        registerCommand(CommandId.file_outputName, outputAndUpdateShowBar),

        // 注册聊天机器人相关命令。
        registerCommand(CommandId.chatjpt_history, chatjptLogView),
        registerCommand(CommandId.chatjpt_debug, () => sendCodeToAi('代码Debug', 1)),
        registerCommand(CommandId.chatjpt_optimization, () => sendCodeToAi('优化重构', 2)),
        registerCommand(CommandId.chatjpt_explainDetail, () => sendCodeToAi('详细解释', 3)),
        registerCommand(CommandId.chatjpt_commentGeneration, () => sendCodeToAi('注释生成', 6)),
        registerCommand(CommandId.chatjpt_naturalLanguageGenerates, () => sendCodeToAi('自然语言生成', 5)),
        registerCommand(CommandId.chatjpt_APIdetailedExplanationsAndExamples, () => sendCodeToAi('API详细解释和示例', 8)),
        registerCommand(CommandId.chatjpt_generateInspirationAndCreativity, () => sendCodeToAi('衍生更多灵感和创意', 9)),
        registerCommand(CommandId.chatjpt_splitKnowledge, () => sendCodeToAi('拆分知识点并命题', 10)),
        registerCommand(CommandId.chatjpt_git, showGitBar),
        registerCommand(CommandId.chatjpt_fastFunction, highlightCodeLinesFunction),
        registerCommand(CommandId.chatjpt_quickFix, (text, fix) => { sendCodeToAi(fix, 90, text); })
    );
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

    context.subscriptions.push(
        // 注册扩展地图树状视图
        vscode.window.createTreeView('expandMap', { treeDataProvider: mapTreeDataProvider }),
        // 注册Arena项目模型树状视图
        vscode.window.createTreeView('modelsMap', { treeDataProvider: modelsMapTreeDataProvider }),
        // 注册Arena项目图片树状视图
        vscode.window.createTreeView('photoMap', { treeDataProvider: photoMapTreeDataProvider }),
        // 注册Arena项目临时聊天频道[游玩端]树状视图
        vscode.window.createTreeView('tempChatPlayMap', { treeDataProvider: tempChatPlayMapTreeDataProvider }),
        // 注册Arena项目临时聊天频道[创作端]树状视图
        vscode.window.createTreeView('tempChatEditMap', { treeDataProvider: tempChatEditMapTreeDataProvider }),
        // 注册Chat吉PT Web视图。
        vscode.window.registerWebviewViewProvider(ChatjptViewModel.viewType, chatjptConfig, { "webviewOptions": { "retainContextWhenHidden": true } }),
        // 注册Chatjpt函数快速选择功能
        vscode.languages.registerCodeLensProvider({ scheme: 'file', language: 'typescript' }, new ChatjptFunctionProvider),
        // 注册daoCfg快速配置功能
        vscode.languages.registerCodeLensProvider({ scheme: 'file', language: 'json' }, new dao3CfgProvider),
        // 将代码动作提供者注册到VS Code的代码动作系统中。
        vscode.languages.registerCodeActionsProvider({ scheme: 'file', language: 'typescript' }, new ChatjptCodeActionProvider),
        // 创建输出频道
        OutputChannel.setOutputChannel("ArenaPro").getInstance().getOutputChannel()
    );
}



// 扩展QuickPickItem接口以包含自定义的command字段
interface ExtendedQuickPickItem extends vscode.QuickPickItem {
    command?: CommandId; // 方便选择该项时调用命令
}

// 定义一个映射表来存储命令ID与对应的设置项
export const commandToSetting = new Map([
    [CommandId.userCenterTool_accountsLogin, ConfigurationItem.USER_CENTER_TOOL],
    [CommandId.chatjpt_setting, ConfigurationItem.CHATJPT_TOOL],
    [CommandId.file_nodeJs_setting, ConfigurationItem.NODEJS_TOOL]
]);


// 工具条项目定义分离出来，便于管理和可能的扩展
export const userCenterToolItems: ExtendedQuickPickItem[] = [
    {
        label: "$(accounts-view-bar-icon) 登录神岛账号",
        command: CommandId.userCenterTool_accountsLogin
    },
    {
        label: "------快捷功能------",
    },
    {
        label: "$(comments-view-icon) 评论我的",
        command: CommandId.userCenterTool_comment
    },
    {
        label: "$(comment-add) 系统评论",
        command: CommandId.userCenterTool_sysComment
    },
    {
        label: "------其他功能------",
    },
    {
        label: "$(notebook) 神岛API文档",
        command: CommandId.userCenterTool_help
    },
    {
        label: "$(log-out) 退出登录",
        command: CommandId.userCenterTool_accountsLogout
    },
    {
        label: "------插件配置------",
    },
    {
        label: "$(settings-gear) NodeJs相关",
        command: CommandId.file_nodeJs_setting
    },
    {
        label: "$(settings-gear) Chat吉PT",
        command: CommandId.chatjpt_setting
    },
];
