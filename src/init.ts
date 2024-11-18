import * as vscode from "vscode";
import * as command from "@ap/command";
import { setLogin } from "@ap/util/request";
import checkDts from "@ap/util/mapFile/checkDts";
import checkSnippets from "@ap/util/vscode/checkSnippets";
//初始化模块。
export function init(context: vscode.ExtensionContext) {
    checkDts(false);
    checkSnippets();
    CreateStatusBar.init(context);
    setLogin();
}

/**
 * 创建状态栏的类
 * 提供初始化状态栏项的方法和创建具体状态栏项的私有方法
 */
export class CreateStatusBar {
    // 状态栏的默认颜色
    static STATUS_BAR_COLOR = "#ff8100";
    // 成功状态的颜色
    static STATUS_SUCCESS_COLOR = "#00ff00";
    // 用户中心工具的状态栏项对象
    static userCenterToolObj: vscode.StatusBarItem;
    // 构建工具的状态栏项对象
    static buildToolObj: vscode.StatusBarItem;
    // 构建HMR工具的状态栏项对象
    static buildHMRToolObj: vscode.StatusBarItem;

    /**
     * 初始化状态栏项
     * @param context VS Code扩展上下文，用于管理状态栏项的生命周期
     */
    static init(context: vscode.ExtensionContext) {

        // 如果用户中心工具的状态栏项尚未创建，则创建它
        if (!this.userCenterToolObj) {
            this.userCenterToolObj = this.createUserCenterTool();
        }
        // 如果构建工具的状态栏项尚未创建，则创建它
        if (!this.buildToolObj) {
            this.buildToolObj = this.createBuildTool();
        }
        // 如果HMR构建工具的状态栏项尚未创建，则创建它
        if (!this.buildHMRToolObj) {
            this.buildHMRToolObj = this.createHMRBuildTool();
        }
        context.subscriptions.push(this.userCenterToolObj, this.buildToolObj, this.buildHMRToolObj);
    }

    /**
     * 创建用户中心工具的状态栏项
     * @returns 创建的用户中心工具状态栏项对象
     */
    private static createUserCenterTool() {
        // 创建状态栏项并设置其属性
        const toolObj = this.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
        toolObj.text = "$(arena-icon)";
        toolObj.command = command.CommandId.userCenterTool_showBar;
        toolObj.color = this.STATUS_BAR_COLOR;
        toolObj.show();
        return toolObj;
    }

    /**
     * 创建构建工具的状态栏项
     * @returns 创建的构建工具状态栏项对象
     */
    private static createBuildTool() {
        // 创建状态栏项并设置其属性
        const toolObj = this.createStatusBarItem(vscode.StatusBarAlignment.Left, 0);
        toolObj.text = '$(arena-build-icon) 完整构建项目';
        toolObj.tooltip = "完整构建当前Arena-Ts项目，并转换成Arena-Js项目并同步神岛编辑器中。";
        toolObj.command = command.CommandId.file_buildNUpload;
        toolObj.show();
        return toolObj;
    }

    /**
     * 创建HMR构建工具的状态栏项
     * @returns 创建的构建工具状态栏项对象
     */
    private static createHMRBuildTool() {
        // 创建状态栏项并设置其属性
        const toolObj = this.createStatusBarItem(vscode.StatusBarAlignment.Left, 1);
        toolObj.text = '$(arena-build-icon) HMR服务器';
        toolObj.tooltip = "开启/关闭当前项目的HMR服务，实时编译Arena-Ts项目并同步至神岛编辑器中。";
        toolObj.command = command.CommandId.file_reHMR;
        toolObj.color = this.STATUS_BAR_COLOR;
        toolObj.show();
        return toolObj;
    }

    /**
     * 创建状态栏项的通用方法
     * @param alignment 状态栏项的对齐方式
     * @param priority 状态栏项的优先级，决定其显示顺序
     * @returns 创建的状态栏项对象
     */
    private static createStatusBarItem(alignment: vscode.StatusBarAlignment, priority: number): vscode.StatusBarItem {
        // 创建并返回状态栏项对象
        const toolObj = vscode.window.createStatusBarItem(alignment, priority);
        return toolObj;
    }
}