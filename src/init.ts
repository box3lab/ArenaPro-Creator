import * as vscode from "vscode";
import * as functionDecorator from './util/aiCodeInteraction/functionDecorator';
import * as command from "./command";
import { setLogin } from "./util/request";
import checkDts from "./util/checkDts";
//初始化模块。
export function init(context: vscode.ExtensionContext) {
    checkDts(false);
    functionDecorator.init(context);
    CreateStatusBar.init(context);
    setLogin();
}

export class CreateStatusBar {
    static STATUS_BAR_COLOR = "#ff8100";
    static STATUS_SUCCESS_COLOR = "#00ff00";
    static userCenterToolObj: vscode.StatusBarItem;
    static buildToolObj: vscode.StatusBarItem;
    static init(context: vscode.ExtensionContext) {
        context.subscriptions.push(this.userCenterTool());
        context.subscriptions.push(this.buildTool());
    }
    private static userCenterTool() {
        this.userCenterToolObj = vscode.window.createStatusBarItem(
            vscode.StatusBarAlignment.Right,
            100
        );
        this.userCenterToolObj.text = "$(arena-icon)";
        this.userCenterToolObj.command = command.CommandId.userCenterTool_showBar;
        this.userCenterToolObj.show();
        return this.userCenterToolObj;
    }

    private static buildTool() {
        this.buildToolObj = vscode.window.createStatusBarItem(
            vscode.StatusBarAlignment.Left,
            0
        );
        this.buildToolObj.text = '$(arena-build-icon) 构建Arena-Ts';
        this.buildToolObj.command = command.CommandId.file_buildNUpload;
        this.buildToolObj.show();
        return this.buildToolObj;
    }
}