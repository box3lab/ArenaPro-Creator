import { getPackageJson } from "../util/packageJson";
import { Client } from "./request";
import { auth } from "../util/request";
import { FolderReader, Scripts } from "./translate";
import type { PackageConfig } from "../types/config";
import { showErrorMessage, showInformationMessage, showProgress } from "../util/vscode/message";
import AppConfig from "./config";
import { isFileExists, read, ReadMode } from "../util/fs";

import path from "path";
import * as vscode from "vscode";

function solveIfNotAbsolute(temp: string) {
    const packagePath = vscode.workspace.workspaceFolders![0].uri.fsPath;
    return path.isAbsolute(temp) ? temp : path.resolve(packagePath, temp);
}

export async function buildNUpload() {
    showProgress("正在构建并上传", async (progress) => {
        try {
            const time = Date.now();

            const arenaProFileConfig = await getPackageJson<PackageConfig["file"]>("file");
            const arenaProMapConfig = await getPackageJson<PackageConfig["map"]>("map");
            if (!arenaProFileConfig || !arenaProMapConfig) {
                showErrorMessage("请先配置文件和地图信息");
                return;
            }
            if (!arenaProFileConfig.typescript) {
                showErrorMessage("请先配置typescript信息");
                return;
            }
            if (!arenaProMapConfig.id || !arenaProMapConfig.editHash || !arenaProMapConfig.playHash) {
                showErrorMessage("请先配置地图信息: id, editHash, playHash");
                return;
            }

            const client = new Client({
                token: auth,
                mapId: arenaProMapConfig.id,
                dev: arenaProFileConfig.dev || false,
                folderReader: FolderReader.getInstance(),
                ua: arenaProFileConfig.userAgent,
            });

            const scripts = Scripts.createScripts({
                temp: solveIfNotAbsolute(arenaProFileConfig.typescript.temp || "temp"),
                server: solveIfNotAbsolute(arenaProFileConfig.typescript.server || "server"),
                client: solveIfNotAbsolute(arenaProFileConfig.typescript.client || "client"),
                development: !!arenaProFileConfig.development
            });

            progress.report({ message: "正在准备" });
            await Promise.all([
                scripts.server.prepare(),
                scripts.client.prepare(),
            ]);

            progress.report({ message: "正在打包" });
            let paths: [string, string] = ['', ''];

            if (AppConfig.extension.compile.typescript.allowParallel) {
                paths = await Promise.all<Promise<string>>([
                    scripts.server.pack(),
                    scripts.client.pack()
                ]) as [string, string];
            } else {
                const m = {
                    server: 0,
                    client: 1,
                };
                for (const key of Object.keys(m)) {
                    try {
                        const k: "server" | "client" = key as any as "server" | "client";
                        paths[m[k]] = await scripts[k].pack();
                    } catch (error) {
                        showErrorMessage(`${key} pack failed: ${error}`);
                        console.log(error);
                        return;
                    }
                }
            }

            if (!auth) {
                showErrorMessage("打包结束，如需上传，请先登录。用时: " + ((Date.now() - time) / 1000).toFixed(2) + "s");
                return;
            }

            progress.report({ message: "正在上传" });

            if (!paths[0] || !paths[1] || !(await isFileExists(paths[0])) || !await(isFileExists(paths[1]))) {
                showErrorMessage("Webpack打包失败!");
                return;
            }

            const { READ } = ReadMode;
            const contents: [Buffer, Buffer] = await Promise.all<[Promise<Buffer>, Promise<Buffer>]>(
                paths.map((path) =>
                    read(path, { mode: READ, raw: true })
                ) as [Promise<Buffer>, Promise<Buffer>]
            );
            await client.updateAllFiles(contents);
            showInformationMessage("上传完成! 用时: " + ((Date.now() - time) / 1000).toFixed(2) + "s");
        } catch (err: any) {
            console.log(err);
            showErrorMessage((err instanceof Error) ? (err.message + "\n" + err.stack) : "出现错误: " + err);
        }
    });
}
