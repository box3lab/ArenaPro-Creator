import * as vscode from "vscode";
import { showErrorMessage, showInformationMessage } from "../../util/vscode/message";
import { userCenterToolItems, commandToSetting } from "../../command";
import { getPackageJson, updatePackageJson } from "../packageJson";
import { PackageConfig } from "src/types/config";

// 对用户操作进行处理的函数
export const outputAndUpdateShowBar = async () => {
    try {
        const outputAndUpdateConfig = await getPackageJson<PackageConfig["outputAndUpdate"]>("outputAndUpdate");
        if (!outputAndUpdateConfig) {
            showInformationMessage(`输出和上传列表为空，请先配置`);
            return;
        }
        const selectedOption = await vscode.window.showQuickPick(outputAndUpdateConfig, {
            title: '选择当前输出和上传的文件名',
            matchOnDescription: true,
            canPickMany: false,
        });

        if (selectedOption) {
            if (!selectedOption) { return; }
            const index = outputAndUpdateConfig.indexOf(selectedOption as never);
            if (index !== -1) {
                outputAndUpdateConfig.unshift(outputAndUpdateConfig.splice(index, 1)[0]);
            }
            updatePackageJson('outputAndUpdate', outputAndUpdateConfig);
            showInformationMessage(`已选择当前输出和上传的文件名: ${selectedOption}`);
        }
    } catch (error) {
        // 处理可能的用户取消操作或其他异常
        showErrorMessage(`选择操作遇到错误: ${error}`);
    }
};

