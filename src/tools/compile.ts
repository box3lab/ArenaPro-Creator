import { mergeObject } from "../util/data";
import { getPackageJson } from "../util/packageJson";
import { Client } from "./request";
import { auth } from "../util/request";
import { FolderReader, Scripts } from "./translate";
import type { PackageScriptsConfig } from "../types/translate";
import type { PackageConfig } from "../types/config";

import path from "path";
import * as vscode from "vscode";
import { showErrorMessage, showInformationMessage, showProgress } from "../util/vscode/message";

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
            if (!arenaProFileConfig || !arenaProMapConfig || !arenaProFileConfig.typescript || !arenaProMapConfig.id) {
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
            });

            progress.report({ message: "正在准备" });
            await Promise.all([
                scripts.server.prepare(),
                scripts.client.prepare(),
            ]);

            progress.report({ message: "正在打包" });
            const paths: [string, string] = ['', ''];
            try {
                paths[0] = await scripts.server.pack();
            } catch (error) {
                showErrorMessage('Server pack failed:' + error);
                console.log(error);
                return;
            }
            try {
                paths[1] = await scripts.client.pack();
            } catch (error) {
                showErrorMessage('Client pack failed:' + error);
                console.log(error);
                return;
            }

            progress.report({ message: "正在上传" });

            const contents: [Buffer, Buffer] = await Promise.all<[Promise<Buffer>, Promise<Buffer>]>(
                paths.map((path) => FolderReader.getInstance().readRaw(path)) as [Promise<Buffer>, Promise<Buffer>]
            );
            await client.updateAllFiles(contents);
            showInformationMessage("上传完成! 用时: " + ((Date.now() - time) / 1000).toFixed(2) + "s");
        } catch (err: any) {
            console.log(err);
            showErrorMessage((err instanceof Error) ? (err.message + "\n" + err.stack) : "出现错误: " + err);
        }
    });
}
