import * as vscode from "vscode";
import { PackageConfig } from "@ap/types/config";
import { BASE_CFG_JSON, getPackageJson } from "@ap/util/packageJson";
import { arenaErrorMsg } from "@ap/util/vscode/errorMsg";
import { showErrorMessage, showProgress, showInformationMessage } from "@ap/util/vscode/message";
import { Client } from "./request";
import { auth } from "@ap/util/request";
import { FolderReader, Scripts } from "./translate";
import { ConfigurationItem, ConfigurationKey } from "@ap/util/vscode/setInsConfig";
import getFilePath from "@ap/util/vscode/getFilePath";
import { tempPath } from "@ap/util/tempPath";
import path from "path";
import { queue, sleep } from "@ap/util/data";
import { OutputChannel, OutputWrapper } from "@ap/util/vscode/output";
import { read, ReadMode } from "@ap/util/fs";

function solveIfNotAbsolute(temp: string, base?: string) {
    if (tempPath) {
        return path.isAbsolute(temp) ? temp : path.resolve(
            base ?? tempPath, temp);
    }
    return temp;
}
interface hmrObj {
    stop: () => boolean;
};
const hmr: Record<string, [hmrObj | null, hmrObj | null]> = {};
export async function startHMR() {
    const buildPath = getFilePath();
    if (!buildPath) {
        showErrorMessage(arenaErrorMsg.OPEN_WORKSPACE);
        return;
    }
    if (hmr[buildPath]) {
        showErrorMessage(arenaErrorMsg.THE_MODULE_HOT_SWAP_SERVER_IS_ALREADY_RUNNING);
        return;
    }
    showProgress("正在启动HMR服务器", async (progress) => {
        Scripts.setRootDir(buildPath);
        const outputWrapper = new OutputWrapper(OutputChannel.getInstance(), "HMR Runtime");
        let arenaProClientOutputName = undefined;
        let arenaProServerOutputName = undefined;
        // 分别获取文件和地图的配置信息。
        const arenaProFileConfig = await getPackageJson<PackageConfig["file"]>("file");
        const arenaProMapConfig = await getPackageJson<PackageConfig["map"]>("map");
        const arenaProOutputNameConfig = await getPackageJson<PackageConfig["outputAndUpdate"]>("outputAndUpdate");

        // 校验配置信息是否完整，如果不完整则显示错误消息并终止操作。
        if (!arenaProFileConfig || !arenaProMapConfig) {
            showErrorMessage(arenaErrorMsg.PROFILE_AND_MAP_INFORMATION);
            return;
        }
        if (!arenaProFileConfig.typescript) {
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
            dev: false,
            folderReader: FolderReader.getInstance(),
            ua: vscode.workspace.getConfiguration(ConfigurationItem.USER_CENTER_TOOL).get(ConfigurationKey.USER_AGNET),
        });



        const pkgPath = getFilePath() || "";
        if (!pkgPath) {
            showErrorMessage(arenaErrorMsg.CONFIGURE_PACKAGE_JSON);
            return;
        }

        const serverBase = solveIfNotAbsolute(arenaProFileConfig.typescript.server.base, pkgPath ?? "");
        const clientBase = solveIfNotAbsolute(arenaProFileConfig.typescript.client.base, pkgPath ?? "");
        const scripts = Scripts.createScripts({
            server: {
                base: serverBase,
                entry: serverEntry || "src/App.ts",
                development: !!arenaProFileConfig.typescript.server.development,
                webpack: arenaProFileConfig.typescript.server.webpack,
                output: arenaProServerOutputName || "_server_bundle.js",
            },
            client: {
                base: clientBase,
                entry: clientEntry || "src/clientApp.ts",
                development: !!arenaProFileConfig.typescript.client.development,
                webpack: arenaProFileConfig.typescript.client.webpack,
                output: arenaProClientOutputName || "_client_bundle.js",
            },
        });

        console.log("Starting HMR");

        progress.report({ message: "校验完成，正在准备启动..." });

        const serverWp = await scripts.server.setupHmr(
            path.resolve(serverBase, serverEntry || "src/App.ts"),
            path.resolve(serverBase, await scripts.server.getDist(), arenaProServerOutputName || "_server_bundle.js")
        );
        const clientWp = await scripts.client.setupHmr(
            path.resolve(clientBase, clientEntry || "src/clientApp.ts"),
            path.resolve(clientBase, await scripts.client.getDist(), arenaProClientOutputName || "_client_bundle.js")
        );

        console.log("Server WP", serverWp);
        console.log("Client WP", clientWp);

        const upload = async (isServer: boolean, filePath: string) => {
            return new Promise(async (resolve) => {
                const { READ } = ReadMode;
                const contents = await read(filePath, { mode: READ, raw: true });
                if (!contents) {
                    return;
                }
                const res = await client.updateFile(
                    isServer ? 0 : 1,
                    contents,
                    arenaProServerOutputName,
                    arenaProClientOutputName
                );
                resolve(res);
            });
        };

        progress.report({ message: "坐和放宽，正在启动..." });

        // 启动服务器
        const serverHmr = await scripts.server.startHmrServer(
            'Server',
            serverWp,
            arenaProServerOutputName || "_server_bundle.js",
            (filePath: string) => {
                outputWrapper.info("Server changed: " + filePath);
                upload(true, filePath).then((result) => {
                    if (result === true) {
                        outputWrapper.info("Server updated！");
                    } else {
                        outputWrapper.error("Server update failed: " + result);
                    }
                });
            }
        );
        const clientHmr = await scripts.client.startHmrServer(
            'Client',
            clientWp,
            arenaProClientOutputName || "_client_bundle.js",
            (filePath: string) => {
                outputWrapper.info("Client changed: " + filePath);
                upload(false, filePath).then((result) => {
                    if (result === true) {
                        outputWrapper.info("Client updated！");
                    } else {
                        outputWrapper.error("Client update failed: " + result);
                    }
                });
            }
        );
        hmr[buildPath] = [serverHmr, clientHmr];
    });
}

export async function stopHMR(): Promise<boolean> {

    const buildPath = getFilePath();
    if (!buildPath) {
        showInformationMessage(arenaErrorMsg.OPEN_WORKSPACE);
        return false;
    }
    const pkgPath = path.parse(getFilePath(BASE_CFG_JSON) || "").dir;
    if (!pkgPath) {
        showErrorMessage(arenaErrorMsg.CONFIGURE_PACKAGE_JSON);
        return false;
    }
    if (!hmr[buildPath]) {
        showErrorMessage(arenaErrorMsg.THE_MODULE_HOT_SWAP_SERVER_IS_NOT_STARTED);
        return false;
    }

    hmr[buildPath].forEach(async h => {
        h?.stop();
    });
    delete hmr[buildPath];
    const arenaProFileConfig = await getPackageJson<PackageConfig["file"]>("file");
    if (arenaProFileConfig) {
        await processFile(arenaProFileConfig.typescript.server.base, arenaProFileConfig.typescript.server.entry || "src/App.ts", pkgPath);
        await processFile(arenaProFileConfig.typescript.client.base, arenaProFileConfig.typescript.client.entry || "src/clientApp.ts", pkgPath);
    }
    return true;

}




export async function stopHMRAll() {
    Object.entries(hmr).find(([buildPath, hmrItem]) => {
        hmrItem.forEach(h => {
            h?.stop();
        });
        delete hmr[buildPath];
    });
}



async function processFile(basePath: string, entry: string, pkgPath?: string) {
    try {
        const filePath = path.resolve(solveIfNotAbsolute(basePath, pkgPath ?? ""), entry);
        const document = await vscode.workspace.openTextDocument(filePath);
        const insertText = 'console.log("ArenaPro HMR 刷新中，不会影响任何文件，请稍等....");\n';
        const edit = new vscode.WorkspaceEdit();
        edit.insert(document.uri, new vscode.Position(0, 0), insertText);
        await vscode.workspace.applyEdit(edit);
        await document.save();
        const rangeToDelete = new vscode.Range(new vscode.Position(0, 0), new vscode.Position(1, 0));
        const edit2 = new vscode.WorkspaceEdit();
        edit2.delete(document.uri, rangeToDelete);
        await vscode.workspace.applyEdit(edit2);
        await document.save();
    } catch (error) {
        console.error(`处理文件时发生错误: ${error}`);
    }
}