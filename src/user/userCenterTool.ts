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
        description: "",
        command: "ap.userCenterTool.accountsLogin"
    },
    {
        label: "------地图操作------",
        command: ""
    },
    {
        label: "$(breakpoints-view-icon) 打开创作地图",
        description: "",
        command: "ap.userCenterTool.showMap"
    },
    {
        label: "------项目设置------",
        command: ""
    }, {
        label: "$(diff-review-insert) 新建Arena-Ts项目",
        description: "",
        command: "ap.file.createProject"
    },
    {
        label: "$(extensions-editor-label-icon) 项目链接地图配置",
        description: "",
        command: "ap.file.mapTool"
    },
    {
        label: "$(ports-view-icon) 选择项目根路径",
        description: "",
        command: "ap.file.setRootDirectoryPath"
    },
    {
        label: "------快捷功能------",
        command: ""
    },
    {
        label: "$(notebook-kernel-select) 游玩地图数据",
        description: "",
        command: "ap.map.playData"
    },
    {
        label: "$(comments-view-icon) 评论我的",
        description: "",
        command: "ap.userCenterTool.comment"
    },
    {
        label: "$(comment-add) 系统评论",
        description: "",
        command: "ap.userCenterTool.sysComment"
    },
    {
        label: "------其他功能------",
        command: ""
    },
    {
        label: "$(extensions-install-count) 同步神岛d.ts文件",
        description: "",
        command: "ap.file.checkDts"
    },
    {
        label: "$(notebook) 神岛API文档",
        description: "",
        command: "ap.userCenterTool.help"
    },
    {
        label: "$(log-out) 退出登录",
        description: "",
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
userCenterTool.command = COMMAND_ID;
userCenterTool.show();

// 初始化状态栏项
export const buildTool = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Left,
    0
);
if (vscode.workspace.workspaceFolders) {
    buildTool.text = '$(arena-build-icon) 构建Arena-Ts（' + vscode.workspace.workspaceFolders[0].name + '）';
}
buildTool.command = 'ap.file.upload';
buildTool.show();


// 对用户操作进行处理的函数
export const userCenterToolShowBar = async () => {
    try {
        const selectedOption = await vscode.window.showQuickPick(userCenterToolItems, {
            title: STATUS_BAR_TOOLTIP,
            matchOnDescription: true,
            canPickMany: false,
        });

        if (selectedOption && selectedOption.command) {
            if (selectedOption.command === "ap.userCenterTool.accountsLogin") {
                vscode.commands.executeCommand('workbench.action.openSettings', 'box3arenapro.userCenterTool');
            } else {
                vscode.commands.executeCommand(selectedOption.command);
            }

        }
    } catch (error) {
        // 处理可能的用户取消操作或其他异常
        showErrorMessage(`选择操作遇到错误: ${error}`);
    }
}; 