import { PackageConfig } from "@ap/types/config";
import { createDirAndWriteFile, writeFile } from "@ap/util/fs";
import { getPackageJson } from "@ap/util/packageJson";
import { tempPath } from "@ap/util/tempPath";
import path from "path";

export function transformDao3Resources(resources: Record<string, any>, type: string, typeCH: string) {
    const config: Record<string, any> = {};

    const pathG = tempPath;
    if (!pathG) {
        return;
    }
    const snippetsFilePath = path.join(pathG, ".vscode", "dao3-" + type + ".code-snippets");
    const dtsServerFilePath = path.join(pathG, "server", "types", "Game" + type + "Assets.d.ts");
    // const dtsClientFilePath = path.join(pathG, "client", "types", "Game" + type + "Assets.d.ts");
    getPackageJson<PackageConfig>('map')
        .then((packageJson) => {
            if (packageJson) {
                const mapId = packageJson.id;
                if (mapId) {
                    let configDts: string = `/**
 * 地图${typeCH}资源
 * - 同步时间：${new Date().toString()}
 * - 地图ID：${mapId}
 * - 请勿手动修改此文件，如需同步请使用Arena资源管理器对应资源列表进行刷新操作。
 */
type Game${type}Asset = `;
                    for (const key of Object.keys(resources)) {
                        config[key] = {
                            prefix: `#${key}`,
                            body: [`'${key}'`],
                            description: `地图${typeCH}资源 [ID:${mapId}]`,
                            scope: "typescript,javascript"
                        };
                        configDts += `'${key}' | `;
                    }
                    createDirAndWriteFile(snippetsFilePath, JSON.stringify(config, null, 2));
                    configDts = configDts.substring(0, configDts.length - 2);
                    createDirAndWriteFile(dtsServerFilePath, configDts);
                    // createDirAndWriteFile(dtsClientFilePath, configDts);
                }
            }
        });
}