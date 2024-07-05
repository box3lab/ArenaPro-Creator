import * as vscode from "vscode";

// 将状态栏配置和工具条项目定义为常量或配置项，以便于维护
const STATUS_BAR_TEXT = "ArenaPro";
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
        label: "$(accounts-view-bar-icon) 登陆账户",
        description: "",
        command: "ap.userCenterTool.accountsLogin"
    },
<<<<<<< HEAD
    { 
        label: "$(tools) 地图链接配置",
        description: "",
        command: "ap.userCenterTool.mapTool"
    },
=======
    // { 
    //     label: "$(tools) 地图链接配置",
    //     description: "",
    //     command: "chatjpt.userCenter"
    // },
>>>>>>> b0e472a78b8151e5f96ae329ea7c3a982b94c6cb
    {
        label: "$(debug-alt) 打开工作区地图",
        description: "",
        command: "ap.userCenterTool.showMap"
    },
    // {
    //     label: "$(notebook) 插件帮助文档",
    //     command: "chatjpt.userCenter"
    // },
    {
        label: "$(log-out) 退出登录",
        command: "ap.userCenterTool.accountsLogout"
    },
    
];

// 初始化状态栏项
export const userCenterTool = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Right,
    100
);
userCenterTool.text = STATUS_BAR_TEXT;
userCenterTool.tooltip = STATUS_BAR_TOOLTIP;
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

        if (selectedOption) {
            vscode.commands.executeCommand(selectedOption.command);
        }
    } catch (error) {
        // 处理可能的用户取消操作或其他异常
        vscode.window.showErrorMessage(`选择操作遇到错误: ${error}`);
    }
}; 