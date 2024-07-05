import { mergeObject } from "src/util/data";
import { getPackageJson } from "src/util/packageJson";
import { Client } from "./request";
import { auth } from "src/util/request";
import { FolderReader, Scripts } from "./translate";
import type { PackageScriptsConfig } from "src/types/translate";
import type { PackageConfig } from "src/types/config";

import path from "path";
import * as vscode from "vscode";

function solveIfNotAbsolute(temp: string) {
    const packagePath = vscode.workspace.workspaceFolders![0].uri.fsPath;
    return path.isAbsolute(temp) ? temp : path.resolve(packagePath, temp);
}

export async function buildNUpload() {
    const arenaProFileConfig = await getPackageJson<PackageConfig["ArenaPro-File"]>("ArenaPro-File");
    const arenaProMapConfig = await getPackageJson<PackageConfig["ArenaPro-Map"]>("ArenaPro-Map");
    if (!arenaProFileConfig || !arenaProMapConfig || !arenaProFileConfig.typescript || !arenaProMapConfig.mapId) {
        return;
    }

    const client = new Client({
        token: auth,
        mapId: arenaProMapConfig.mapId,
        dev: true,
        folderReader: FolderReader.getInstance(),
    });

    const scripts = Scripts.createScripts({
        temp: solveIfNotAbsolute(arenaProFileConfig.typescript.temp || "temp"),
        server: solveIfNotAbsolute(arenaProFileConfig.typescript.server || "server"),
        client: solveIfNotAbsolute(arenaProFileConfig.typescript.client || "client"),
    });

    const paths = await Promise.all([
        scripts.server.prepare().then(scripts.server.pack),
        scripts.client.prepare().then(scripts.client.pack),
    ]);
    await client.updateAllFiles(paths);
}
