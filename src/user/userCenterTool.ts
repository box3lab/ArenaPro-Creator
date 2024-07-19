import * as vscode from "vscode";
import { showErrorMessage } from "../util/vscode/message";
// 将状态栏配置和工具条项目定义为常量或配置项，以便于维护
const STATUS_BAR_TEXT = "$(arena-icon)";
const STATUS_BAR_TOOLTIP = "神奇代码岛ArenaPro管理器";
export const STATUS_BAR_COLOR = "#ff8100";
export const STATUS_SUCCESS_COLOR = '#00ff00';

const COMMAND_ID = "ap.userCenterTool.showBar";

// 扩展QuickPickItem接口以包含自定义的command字段
interface ExtendedQuickPickItem extends vscode.QuickPickItem {
    command: string; // 方便选择该项时调用命令
}

// 工具条项目定义分离出来，便于管理和可能的扩展
export const userCenterToolItems: ExtendedQuickPickItem[] = [
    {
        label: "$(accounts-view-bar-icon) 登录神岛账号",
        description: "输入账号Token，以便后续自动操作",
        command: "ap.userCenterTool.accountsLogin"
    },
    {
        label: "------地图操作------",
        command: ""
    },
    {
        label: "$(breakpoints-view-icon) 打开创作地图",
        description: "在VSCode中访问地图创作端",
        command: "ap.userCenterTool.showMap"
    },
    {
        label: "$(debug-console-view-icon) 构建项目并上传",
        description: "打包项目并上传至地图创作端",
        command: "ap.file.upload"
    },
    {
        label: "------项目设置------",
        command: ""
    }, {
        label: "$(diff-review-insert) 新建Arena项目",
        description: "在根目录区新建脚手架",
        command: "ap.file.createProject"
    },
    {
        label: "$(extensions-editor-label-icon) 项目链接地图配置",
        description: "项目链接至指定扩展地图",
        command: "ap.file.mapTool"
    },
    {
        label: "$(ports-view-icon) 选择项目根目录路径",
        description: "后续执行获取指定根路径内容",
        command: "ap.file.setRootDirectoryPath"
    },
    {
        label: "------其他功能------",
        command: ""
    },
    {
        label: "$(extensions-install-count) 检测并同步神岛d.ts文件",
        description: "检测本地代码提示文件是否最新",
        command: "ap.file.checkDts"
    },
    {
        label: "$(notebook) API文档",
        description: "神岛实验室整理版",
        command: "ap.userCenterTool.help"
    },
    {
        label: "$(log-out) 退出登录",
        description: "销毁本地账号Token",
        command: "ap.userCenterTool.accountsLogout"
    },

];

// 初始化状态栏项
export const userCenterTool = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Right,
    100
);
userCenterTool.text = STATUS_BAR_TEXT;
// userCenterTool.tooltip = STATUS_BAR_TOOLTIP;
userCenterTool.color = STATUS_BAR_COLOR;
userCenterTool.command = COMMAND_ID;
userCenterTool.show();

// 对用户操作进行处理的函数
export const userCenterToolShowBar = async () => {
    try {
        const selectedOption = await vscode.window.showQuickPick(userCenterToolItems, {
            title: STATUS_BAR_TOOLTIP,
            matchOnDescription: true,
            canPickMany: false,
        });

        if (selectedOption && selectedOption.command) {
            vscode.commands.executeCommand(selectedOption.command);
        }
    } catch (error) {
        // 处理可能的用户取消操作或其他异常
        showErrorMessage(`选择操作遇到错误: ${error}`);
    }
}; 