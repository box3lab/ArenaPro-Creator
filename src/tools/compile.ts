import { BASE_CFG_JSON, getPackageJson } from "../util/packageJson";
import { Client } from "./request";
import { auth } from "../util/request";
import { FolderReader, Scripts } from "./translate";
import type { PackageConfig } from "../types/config";
import { showErrorMessage, showInformationMessage, showProgress } from "../util/vscode/message";
import AppConfig from "./config";
import getFilePath from '../util/vscode/getFilePath';
import { isFileExists, read, ReadMode } from "../util/fs";
import { tempPath } from "../util/tempPath";
import path from "path";
import { parallel } from "../util/data";

function solveIfNotAbsolute(temp: string, base?: string) {
    if (tempPath) {
        return path.isAbsolute(temp) ? temp : path.resolve(
            base ?? tempPath, temp);
    }
    return temp;
}
/**
 * 构建并上传代码。
 * 此函数负责协调整个构建和上传过程，包括读取配置、准备脚本、打包代码和上传打包后的文件。
 * 它使用了进度条来反馈过程中的状态。
 */
export async function buildNUpload() {
    const buildPath = await getFilePath();
    if (!tempPath) {
        return;
    }
    // 显示一个进度条，用于指示构建和上传的总体进度。
    showProgress("正在构建并上传", async (progress) => {
        try {
            // 记录开始时间，用于计算整个过程的耗时。
            const time = Date.now();

            // 分别获取文件和地图的配置信息。
            const arenaProFileConfig = await getPackageJson<PackageConfig["file"]>("file");
            const arenaProMapConfig = await getPackageJson<PackageConfig["map"]>("map");
            // 校验配置信息是否完整，如果不完整则显示错误消息并终止操作。
            if (!arenaProFileConfig || !arenaProMapConfig) {
                showErrorMessage("请先配置文件和地图信息");

                return;
            }
            if (!arenaProFileConfig.typescript) {
                showErrorMessage("请先配置typescript信息");

                return;
            }
            if (!arenaProMapConfig.id || !arenaProMapConfig.editHash) {
                showErrorMessage("请先配置地图信息: id, editHash");

                return;
            }

            // 根据配置信息初始化客户端对象，用于后续的上传操作。
            const client = new Client({
                token: auth,
                mapId: arenaProMapConfig.id,
                dev: false,
                folderReader: FolderReader.getInstance(),
                ua: arenaProFileConfig.userAgent,
            });

            // 根据配置信息初始化脚本对象，用于代码的打包。
            const data = buildPath;
            if (!data) {
                return;
            }
            Scripts.setRootDir(data);

            const pkgPath = path.parse(await getFilePath(BASE_CFG_JSON) || "").dir;
            if (!pkgPath) {
                showErrorMessage("请先配置package.json");

                return;
            }
            const scripts = Scripts.createScripts({
                server: {
                    base: solveIfNotAbsolute(arenaProFileConfig.typescript.server.base, pkgPath ?? ""),
                    entry: arenaProFileConfig.typescript.server.entry || "App.ts",
                    development: !!arenaProFileConfig.typescript.server.development,
                },
                client: {
                    base: solveIfNotAbsolute(arenaProFileConfig.typescript.client.base, pkgPath ?? ""),
                    entry: arenaProFileConfig.typescript.client.entry || "clientApp.ts",
                    development: !!arenaProFileConfig.typescript.client.development,
                },
                strict: arenaProFileConfig.typescript.strict,
                allowJs: !!arenaProFileConfig.allowJs,
                experimental: arenaProFileConfig.experimental || {},
                tsconfig: arenaProFileConfig.typescript.tsconfig || {},
                types: (arenaProFileConfig.typescript.types || [])
                    .map((type) => solveIfNotAbsolute(type, pkgPath ?? "")),
            });

            // 报告进度，表示正在准备阶段。
            progress.report({ message: "正在编译" });

            // 编译TS项目
            const [serverDist, clientDist] = await Promise.all([
                scripts.server.compile(),
                scripts.client.compile(),
            ]);

            // 安装依赖
            progress.report({ message: "正在安装依赖" });
            await Scripts.installRequirements();

            // 报告进度，表示正在打包阶段。
            progress.report({ message: "正在打包" });

            // 打包服务器和客户端的代码，根据配置决定是否并行打包。
            let paths: [string, string] = await parallel<[string, string], string>(
                [
                    () => scripts.server.pack(
                        path.format({ // change .ts to .js
                            ...path.parse(path.resolve(serverDist, arenaProFileConfig.typescript.server.entry || "App.ts")),
                            base: void 0,
                            ext: ".js",
                        }),
                        path.resolve(serverDist, AppConfig.extension.compile.typescript.outputBundle.server),
                    ),
                    () => scripts.client.pack(
                        path.format({
                            ...path.parse(path.resolve(clientDist, arenaProFileConfig.typescript.client.entry || "clientApp.ts")),
                            base: void 0,
                            ext: ".js",
                        }),
                        path.resolve(clientDist, AppConfig.extension.compile.typescript.outputBundle.client),
                    )
                ], 
                AppConfig.extension.compile.typescript.allowParallel
            );

            // 检查打包结果是否存在，如果不存在则显示错误消息。
            if (!auth) {
                showErrorMessage("打包结束，上传前请先登录神岛账号。用时: " + ((Date.now() - time) / 1000).toFixed(2) + "s");

                return;
            }

            // 报告进度，表示正在上传阶段。
            progress.report({ message: "正在上传" });

            // 读取打包后的文件内容，准备上传。
            if (!paths[0] || !paths[1] || !(await isFileExists(paths[0])) || !await (isFileExists(paths[1]))) {
                showErrorMessage("Webpack打包失败!");

                return;
            }

            const { READ } = ReadMode;
            const contents: [Buffer, Buffer] = await Promise.all<[Promise<Buffer>, Promise<Buffer>]>(
                paths.map((path) =>
                    read(path, { mode: READ, raw: true })
                ) as [Promise<Buffer>, Promise<Buffer>]
            );

            // 上传文件内容。
            await client.updateAllFiles(contents);
            // 完成上传，显示成功消息和耗时。
            showInformationMessage("上传完成! 用时: " + ((Date.now() - time) / 1000).toFixed(2) + "s");

        } catch (err) {
            // 如果过程中出现错误，显示错误消息。
            console.log(err);

            showErrorMessage((err instanceof Error) ? (err.message + "\n" + err.stack) : "出现错误: " + err);
        }

    });
}