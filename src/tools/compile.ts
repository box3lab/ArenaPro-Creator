import { BASE_CFG_JSON, getPackageJson } from "@ap/util/packageJson";
import { Client } from "./request";
import { auth } from "@ap/util/request";
import { FolderReader, Scripts } from "./translate";
import { showErrorMessage, showInformationMessage, showProgress } from "@ap/util/vscode/message";
import { isFileExists, read, ReadMode } from "@ap/util/fs";
import { tempPath } from "@ap/util/tempPath";
import { parallel } from "@ap/util/data";
import { arenaErrorMsg } from "@ap/util/vscode/errorMsg";
import { OutputChannel, OutputWrapper } from "@ap/util/vscode/output";
import AppConfig from "./config";
import getFilePath from '@ap/util/vscode/getFilePath';
import * as vscode from "vscode";
import type { PackageConfig } from "@ap/types/config";
import { ConfigurationItem, ConfigurationKey } from "@ap/util/vscode/setInsConfig";
import path from "path";
import { CreateStatusBar } from "@ap/init";

function solveIfNotAbsolute(temp: string, base?: string) {
    if (tempPath) {
        return path.isAbsolute(temp) ? temp : path.resolve(
            base ?? tempPath, temp);
    }
    return temp;
}
export const buildMsg = "正在把Arena-Ts项目构建成Arena-Js项目中，请等待...（再次点击可显示日志）";
/**
 * 构建并上传代码。
 * 此函数负责协调整个构建和上传过程，包括读取配置、准备脚本、打包代码和上传打包后的文件。
 * 它使用了进度条来反馈过程中的状态。
 */
export async function buildNUpload() {
    if (CreateStatusBar.buildToolObj.tooltip === buildMsg) {
        OutputChannel.getInstance().show();
        return;
    }
    const buildPath = getFilePath();
    if (!tempPath) {
        showErrorMessage(arenaErrorMsg.OPEN_WORKSPACE);
        return;
    }
    CreateStatusBar.buildToolObj.text = '$(loading~spin) Arena-Js项目构建中...';
    CreateStatusBar.buildToolObj.tooltip = buildMsg;
    const outputWrapper = new OutputWrapper(
        OutputChannel.getInstance()
    );
    outputWrapper.info("Start building and uploading task.");

    // 显示一个进度条，用于指示构建和上传的总体进度。
    showProgress("构建Arena-Js项目", async (progress) => {
        try {
            // 记录开始时间，用于计算整个过程的耗时。
            const time = Date.now();
            let arenaProClientOutputName = undefined;
            let arenaProServerOutputName = undefined;
            // 分别获取文件和地图的配置信息。
            const arenaProFileConfig = await getPackageJson<PackageConfig["file"]>("file");
            const arenaProMapConfig = await getPackageJson<PackageConfig["map"]>("map");
            const arenaProOutputNameConfig = await getPackageJson<PackageConfig["outputAndUpdate"]>("outputAndUpdate");

            // 校验配置信息是否完整，如果不完整则显示错误消息并终止操作。
            if (!arenaProFileConfig || !arenaProMapConfig) {
                stopCompileBuildToolObj();
                showErrorMessage(arenaErrorMsg.PROFILE_AND_MAP_INFORMATION);
                return;
            }
            if (!arenaProFileConfig.typescript) {
                stopCompileBuildToolObj();
                showErrorMessage(arenaErrorMsg.CONFIGURE_TYPESCRIPT_INFORMATION);
                return;
            }
            let serverEntry: string | undefined;
            let clientEntry: string | undefined;
            if (arenaProOutputNameConfig && typeof arenaProOutputNameConfig[0] === 'object') {
                arenaProClientOutputName = "_client_" + arenaProOutputNameConfig[0].name;
                arenaProServerOutputName = "_server_" + arenaProOutputNameConfig[0].name;
                serverEntry = arenaProOutputNameConfig[0].serverEntry;
                clientEntry = arenaProOutputNameConfig[0].clientEntry;
            } else if (arenaProOutputNameConfig && arenaProOutputNameConfig.length > 0) {
                arenaProClientOutputName = "_client_" + arenaProOutputNameConfig[0];
                arenaProServerOutputName = "_server_" + arenaProOutputNameConfig[0];
                serverEntry = arenaProFileConfig.typescript.server.entry;
                clientEntry = arenaProFileConfig.typescript.client.entry;
            }
            // 根据配置信息初始化客户端对象，用于后续的上传操作。
            const client = new Client({
                token: auth,
                mapId: arenaProMapConfig.id,
                folderReader: FolderReader.getInstance(),
                ua: vscode.workspace.getConfiguration(ConfigurationItem.USER_CENTER_TOOL).get(ConfigurationKey.USER_AGNET),
            });

            // 根据配置信息初始化脚本对象，用于代码的打包。
            const data = buildPath;
            if (!data) {
                stopCompileBuildToolObj();
                return;
            }
            Scripts.setRootDir(data);

            const pkgPath = path.parse(getFilePath(BASE_CFG_JSON) || "").dir;
            if (!pkgPath) {
                showErrorMessage(arenaErrorMsg.CONFIGURE_PACKAGE_JSON);
                stopCompileBuildToolObj();
                return;
            }
            // const basePath = solveIfNotAbsolute(arenaProFileConfig.typescript.server.base, pkgPath);
            // path.resolve(basePath, "webpack.config.js")
            const scripts = Scripts.createScripts({
                server: {
                    base: solveIfNotAbsolute(arenaProFileConfig.typescript.server.base, pkgPath ?? ""),
                    entry: serverEntry || "src/App.ts",
                    development: !!arenaProFileConfig.typescript.server.development,
                    webpack: arenaProFileConfig.typescript.server.webpack,
                    output: arenaProServerOutputName || "_server_bundle.js",
                },
                client: {
                    base: solveIfNotAbsolute(arenaProFileConfig.typescript.client.base, pkgPath ?? ""),
                    entry: clientEntry || "src/clientApp.ts",
                    development: !!arenaProFileConfig.typescript.client.development,
                    webpack: arenaProFileConfig.typescript.client.webpack,
                    output: arenaProClientOutputName || "_client_bundle.js",
                },
            });

            // 安装依赖
            progress.report({ message: "正在检测/安装依赖" });
            await Scripts.installRequirements();


            // 报告进度，表示正在准备阶段。
            progress.report({ message: "正在编译" });
            // 编译TS项目
            const [serverDist, clientDist] = await Promise.all([
                scripts.server.compile(),
                scripts.client.compile(),
            ]);

            // 报告进度，表示正在打包阶段。
            progress.report({ message: "正在打包" });

            // 打包服务器和客户端的代码，根据配置决定是否并行打包。
            let paths: [string, string] = await parallel<[string, string], string>(
                [
                    () => scripts.server.pack(
                        path.format({ // change .ts to .js
                            ...path.parse(path.resolve(serverDist, serverEntry || "src/App.ts")),
                            base: void 0,
                            ext: ".js",
                        }),
                        path.resolve(serverDist, arenaProServerOutputName || AppConfig.extension.compile.typescript.outputBundle.server),
                    ),
                    () => scripts.client.pack(
                        path.format({
                            ...path.parse(path.resolve(clientDist, clientEntry || "src/clientApp.ts")),
                            base: void 0,
                            ext: ".js",
                        }),
                        path.resolve(clientDist, arenaProClientOutputName || AppConfig.extension.compile.typescript.outputBundle.client),
                    )
                ],
                AppConfig.extension.compile.typescript.allowParallel
            );

            // console.log(
            //     paths[0],
            //     paths[1],
            // );


            // 读取打包后的文件内容，准备上传。
            if (!paths[0] || !paths[1] || !(await isFileExists(paths[0])) || !await (isFileExists(paths[1]))) {
                stopCompileBuildToolObj();
                showErrorMessage(arenaErrorMsg.DESCRIPTION_FAILED_TO_PACKAGE_WEBPACK);
                return;
            }

            // 检查打包结果是否存在，如果不存在则显示错误消息。
            if (!auth) {
                stopCompileBuildToolObj();
                showInformationMessage("打包成功，上传前请先登录神岛账号。用时: " + ((Date.now() - time) / 1000).toFixed(2) + "s");
                return;
            }

            if (!arenaProMapConfig.id || !arenaProMapConfig.editHash) {
                stopCompileBuildToolObj();
                showInformationMessage("打包成功，地图信息暂未配置，无法上传至地图。用时: " + ((Date.now() - time) / 1000).toFixed(2) + "s");
                return;
            }

            // 报告进度，表示正在上传阶段。
            progress.report({ message: "正在上传" });
            const { READ } = ReadMode;
            const contents = await Promise.all<[any, any]>(
                paths.map((path) =>
                    read(path, { mode: READ, raw: true })
                ) as [Promise<any>, Promise<any>]
            );

            // 上传文件内容。
            await client.updateAllFiles(contents, arenaProServerOutputName, arenaProClientOutputName);
            // 完成上传，显示成功消息和耗时。
            showInformationMessage("构建并上传完成! 用时: " + ((Date.now() - time) / 1000).toFixed(2) + "s");
            outputWrapper.success("Finish building and uploading task.");
            stopCompileBuildToolObj();
        } catch (err) {
            // 如果过程中出现错误，显示错误消息。
            console.log(err);
            showErrorMessage((err instanceof Error) ? (err.message || "") : ("出现错误: " + err));
            outputWrapper.error("An error occurred during building and uploading task: " + err);
            stopCompileBuildToolObj();
        }

    });
}

export function stopCompileBuildToolObj() {
    CreateStatusBar.buildToolObj.text = '$(arena-build-icon) 完整构建项目';
    CreateStatusBar.buildToolObj.tooltip = "完整构建当前Arena-Ts项目，并转换成Arena-Js项目并同步神岛编辑器中。";
}

export async function upLoadJsFile(isServer: boolean, filePath: string, fileName: string) {
    return new Promise(async (resolve) => {
        const { READ } = ReadMode;
        const contents = await read(filePath, { mode: READ, raw: true });
        if (!contents) {
            return;
        }
        const arenaProMapConfig = await getPackageJson<PackageConfig["map"]>("map");
        // 校验配置信息是否完整，如果不完整则显示错误消息并终止操作。
        if (!arenaProMapConfig) {
            showErrorMessage(arenaErrorMsg.PROFILE_AND_MAP_INFORMATION);
            return;
        }
        // 根据配置信息初始化客户端对象，用于后续的上传操作。
        const client = new Client({
            token: auth,
            mapId: arenaProMapConfig.id,
            folderReader: FolderReader.getInstance(),
            ua: vscode.workspace.getConfiguration(ConfigurationItem.USER_CENTER_TOOL).get(ConfigurationKey.USER_AGNET),
        });


        const res = await client.updateFile(
            isServer ? 0 : 1,
            contents,
            fileName,
            fileName
        );
        resolve(res);
    });
};