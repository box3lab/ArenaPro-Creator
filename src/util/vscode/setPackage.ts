import path from "path";
import { getDist, getPathAndFileName2Config } from "./getPathAndFileName2Config";
import { showErrorMessage } from "./message";
import { spawnSync } from 'child_process';
import * as vscode from "vscode";
import getFilePath from "./getFilePath";

export async function selectNPMPackagePath() {
    const cwd = getFilePath() || process.cwd();
    interface ExtendedQuickPickItem extends vscode.QuickPickItem {
        dts: string,
        file: string[],
        detail: string
    }
    let pathItems: ExtendedQuickPickItem[] = [];
    const pathAndFileName2Config = await getPathAndFileName2Config();
    if (pathAndFileName2Config) {
        let distPath = await getDist(pathAndFileName2Config.server.base);
        pathItems.push({
            label: "服务端",
            detail: path.relative(cwd, path.posix.normalize(path.resolve(distPath, replaceExtension(pathAndFileName2Config.server.path, "js")))).replace(/\\/g, '/'),
            dts: path.relative(cwd, path.resolve(distPath, replaceExtension(pathAndFileName2Config.server.path, "d.ts"))).replace(/\\/g, '/'),
            file: [path.relative(cwd, path.resolve(distPath, path.dirname(pathAndFileName2Config.server.path))).replace(/\\/g, '/')]
        });
        let distPath2 = await getDist(pathAndFileName2Config.client.base);
        pathItems.push({
            label: "客户端",
            detail: path.relative(cwd, path.posix.normalize(path.resolve(distPath2, replaceExtension(pathAndFileName2Config.client.path, "js")))).replace(/\\/g, '/'),
            dts: path.relative(cwd, path.resolve(distPath2, replaceExtension(pathAndFileName2Config.client.path, "d.ts"))).replace(/\\/g, '/'),
            file: [path.relative(cwd, path.resolve(distPath2, path.dirname(pathAndFileName2Config.client.path))).replace(/\\/g, '/')]
        });
        pathItems.push({
            label: "服务端和客户端",
            detail: "server/dist/shares/sharesApp.js",
            dts: "server/dist/shares/sharesApp.d.ts",
            file: [
                path.relative(cwd, path.resolve(distPath, path.dirname(pathAndFileName2Config.server.path))).replace(/\\/g, '/'),
                path.relative(cwd, path.resolve(distPath2, path.dirname(pathAndFileName2Config.client.path))).replace(/\\/g, '/'),
                "server/dist/shares"
            ]
        });

    }

    const selectedOption = await vscode.window.showQuickPick(pathItems, {
        title: '配置神岛npm包的用途及入口路径',
        matchOnDescription: true,
        canPickMany: false,
    });

    if (selectedOption) {
        const soawnObj = {
            stdio: "ignore",
            shell: true,
            cwd
        };
        let pkgSetCmd = 'npm';
        let pkgSetArgs = ['pkg', 'set'];

        if (selectedOption.label === '服务端' || selectedOption.label === '客户端') {
            pkgSetArgs.push('files[0]=' + selectedOption.file[0]);
            pkgSetArgs.push('files[1]=" "');
            pkgSetArgs.push('files[2]=" "');
            pkgSetArgs.push('main=' + selectedOption.detail);
            pkgSetArgs.push('types=' + selectedOption.dts);
        } else {
            pkgSetArgs.push('files[0]=' + selectedOption.file[0]);
            pkgSetArgs.push('files[1]=' + selectedOption.file[1]);
            pkgSetArgs.push('files[2]=' + selectedOption.file[2]);
            pkgSetArgs.push('main=' + selectedOption.detail);
            pkgSetArgs.push('types=' + selectedOption.dts);
        }
        // @ts-ignore
        const pkgSet = spawnSync(pkgSetCmd, pkgSetArgs, soawnObj);
        if (pkgSet.error) {
            console.error(pkgSet.error);
            process.exit(1);
        }

        if (pkgSet.status !== 0) {
            console.error("修改失败 package.json");
            process.exit(1);
        }
    }

}

function replaceExtension(filename: string, newExtension: string): string {
    const baseName = filename.slice(0, filename.lastIndexOf("."));
    return `${baseName}.${newExtension}`;
}