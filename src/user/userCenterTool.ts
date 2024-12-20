import * as vscode from "vscode";
import { showErrorMessage } from "@ap/util/vscode/message";
import { userCenterToolItems, commandToSetting, CommandId } from "@ap/command";

// 对用户操作进行处理的函数
export const userCenterToolShowBar = async () => {
    try {
        const selectedOption = await vscode.window.showQuickPick(userCenterToolItems, {
            title: 'ArenaPro',
            matchOnDescription: true,
            canPickMany: false,
        });

        if (selectedOption && selectedOption.command) {
            // 使用映射表来查找对应的设置项
            const settingItem = commandToSetting.get(selectedOption.command);
            // 根据找到的设置项执行命令，如果没有找到，则直接执行传入的命令
            if (settingItem) {
                vscode.commands.executeCommand(CommandId.ap_openSettings, "@ext:box3lab.box3arenapro " + settingItem);
            } else {
                vscode.commands.executeCommand(selectedOption.command);
            }

        }
    } catch (error) {
        // 处理可能的用户取消操作或其他异常
        showErrorMessage(`选择操作遇到错误: ${error}`);
    }
};

