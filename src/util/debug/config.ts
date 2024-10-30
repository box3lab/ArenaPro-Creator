import * as vscode from "vscode";
import { getPackageJson } from "../packageJson";
import { PackageConfig } from "@ap/types/config";
import { apiAndPCType, apiType, auth } from "../request";
import { arenaErrorMsg } from "../vscode/errorMsg";
import { showErrorMessage } from "../vscode/message";

/**
 * 竞技场调试配置提供者类
 * 实现了Visual Studio Code的DebugConfigurationProvider接口，用于提供和解析调试配置
 */
export class ArenaDebugConfigProvider implements vscode.DebugConfigurationProvider {
    /**
     * 提供调试配置
     * @param folder 可选的workspacefolder对象，表示当前的工作区文件夹
     * @param token 可选的取消令牌
     * @returns 返回一个包含调试配置的数组
     */
    provideDebugConfigurations(folder: vscode.WorkspaceFolder | undefined, token?: vscode.CancellationToken): vscode.ProviderResult<vscode.DebugConfiguration[]> {
        return [{
            type: "arena-debugger",
            name: "Arena Debugger",
            request: "launch",
            browserType: "chrome"
        }];
    }

    /**
     * 解析调试配置
     * 在调试会话开始之前调用，用于准备和验证调试配置
     * @param folder 可选的workspacefolder对象，表示当前的工作区文件夹
     * @param config 要解析的调试配置对象
     * @param token 可选的取消令牌
     * @returns 返回解析后的调试配置对象
     */
    resolveDebugConfiguration(folder: vscode.WorkspaceFolder | undefined, config: vscode.DebugConfiguration, token?: vscode.CancellationToken): vscode.ProviderResult<vscode.DebugConfiguration> {

        // 试图获取并解析package.json中的配置
        getPackageJson<PackageConfig>('map')
            .then((packageJson) => {
                // 检查是否有所需的编辑哈希和认证信息
                if (packageJson?.editHash && auth && packageJson?.editHash.length > 0) {
                    const breakpoints = vscode.debug.breakpoints;
                    console.log(breakpoints);
                    // 启动调试会话，使用解析得到的URL
                    vscode.debug.startDebugging(undefined, {
                        "name": "Arena Browser",
                        "request": "launch",
                        "type": config.browserType ?? "chrome",
                        "url": `${apiAndPCType[apiType].pc}edit/${packageJson.editHash}?token=${auth}`
                    });

                } else {
                    // 如果配置不完整，显示错误消息
                    showErrorMessage(arenaErrorMsg.LOG_IN_AND_CONFIGURE_MAP_EDITHASH_CORRECTLY);
                }
            })
            .catch(error => {
                // 如果解析package.json失败，显示初始化失败的错误消息
                showErrorMessage(arenaErrorMsg.INITIALIZATION_FAILED_TRY_TO_REOPEN_THE_PLUG_IN);
            });

        // 返回解析后的配置
        return config;
    }
}