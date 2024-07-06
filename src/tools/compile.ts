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
            const arenaProFileConfig = await getPackageJson<PackageConfig["ArenaPro-File"]>("ArenaPro-File");
            const arenaProMapConfig = await getPackageJson<PackageConfig["ArenaPro-Map"]>("ArenaPro-Map");
            if (!arenaProFileConfig || !arenaProMapConfig || !arenaProFileConfig.typescript || !arenaProMapConfig.mapId) {
                return;
            }

            const client = new Client({
                token: auth,
                mapId: arenaProMapConfig.mapId,
                dev: arenaProMapConfig.dev || false,
                folderReader: FolderReader.getInstance(),
                ua: arenaProFileConfig.userAgent,
            });

            const scripts = Scripts.createScripts({
                temp: solveIfNotAbsolute(arenaProFileConfig.typescript.temp || "temp"),
                server: solveIfNotAbsolute(arenaProFileConfig.typescript.server || "server"),
                client: solveIfNotAbsolute(arenaProFileConfig.typescript.client || "client"),
            });

            await Promise.all([
                scripts.server.prepare(),
                scripts.client.prepare(),
            ]);
            progress.report({ message: "准备打包" });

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

            progress.report({ message: "准备上传" });

            const contents: [Buffer, Buffer] = await Promise.all<[Promise<Buffer>, Promise<Buffer>]>(
                paths.map((path) => FolderReader.getInstance().readRaw(path)) as [Promise<Buffer>, Promise<Buffer>]
            );
            await client.updateAllFiles(contents);
            showInformationMessage("上传完成");
        } catch (err: any) {
            console.log(err);
            showErrorMessage((err instanceof Error) ? (err.message + "\n" + err.stack) : "出现错误: " + err);
        }
    });
}
