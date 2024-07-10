import path from "path";
import { createDirAndWriteFile, createDirIfNotExists, createFile, isFileExists, isFolderEmpty, writeFile } from "../util/fs";
import { showWarningMessage } from "../util/vscode/message";
import * as vscode from "vscode";

/**
 * 定义文件类型枚举，包括文件和文件夹两种类型。
 */
enum FileType {
    File = "file",
    Folder = "folder",
}

/**
 * 骨架文件配置对象数组，包含每个骨架文件或文件夹的类型、路径和默认内容。
 */
const Skeleton: {
    type: FileType,
    path: string,
    defaultContent?: string | ((context: vscode.ExtensionContext) => Thenable<string> | Promise<string>),
}[] = [
        {
            type: FileType.File,
            path: "./dao3.config.json",
            defaultContent: JSON.stringify({
                "ArenaPro": {
                    "file": {
                        "typescript": {
                            "temp": "./temp",
                            "server": "./server",
                            "client": "./client"
                        },
                        "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 Edg/126.0.0.0",
                    }
                }
            }, null, 4),
        },
        {
            type: FileType.File,
            path: "./server/index.ts",
        },
        {
            type: FileType.File,
            path: "./client/clientIndex.ts",
        },
        {
            type: FileType.File,
            path: "./.gitignore",
            defaultContent: `out\ndist\ncache\nnode_modules\ntemp`
        },
        {
            type: FileType.File,
            path: "./server/GameAPI.d.ts",
            defaultContent: (context) => vscode.workspace.fs.readFile(vscode.Uri.file(
                context.asAbsolutePath("src/static/GameAPI.d.ts")
            )).then(data => data.toString()),
        },
        {
            type: FileType.File,
            path: "./client/ClientAPI.d.ts",
            defaultContent: (context) => vscode.workspace.fs.readFile(vscode.Uri.file(
                context.asAbsolutePath("src/static/ClientAPI.d.ts")
            )).then(data => data.toString()),
        },
    ];

/**
 * 根据给定的扩展上下文和基础路径，创建骨架文件和文件夹。
 * @param context Visual Studio Code扩展上下文。
 * @param basepath 创建骨架文件和文件夹的基础路径。
 * @returns 返回一个Promise，表示所有创建任务的完成。
 */
export async function skeleton(context: vscode.ExtensionContext, basepath: string) {
    const tasks = [];
    for (const item of Skeleton) {
        const { type, path: p, defaultContent } = item;
        if (type === FileType.File) {
            const filePath = path.resolve(basepath, p);
            const value = typeof defaultContent === "function" ? await defaultContent(context) : defaultContent;
            tasks.push(createDirAndWriteFile(filePath, value || ""));
        } else if (type === FileType.Folder) {
            tasks.push(createDirIfNotExists(path.resolve(basepath, p)));
        }
    }
    await Promise.all(tasks);
    await createPackageJson(basepath);
}

export async function createPackageJson(basepath: string) {
    const packageJsonPath = path.resolve(basepath, "package.json");

    if (await isFileExists(packageJsonPath)) { return; }
    await createFile(packageJsonPath);
    return await writeFile(packageJsonPath, JSON.stringify({}));
}

/**
 * 在给定的文件夹中创建骨架结构。
 * @param context Visual Studio Code扩展上下文。
 * @param filepath 要创建骨架结构的文件夹的URI。
 * @deprecated 请使用npx创建脚手架。
 */
export async function createSkeleton(context: vscode.ExtensionContext, filepath: vscode.Uri) {
    if (!filepath) {
        showWarningMessage("请至少打开一个文件夹");
        return;
    }
    const basepath = filepath.fsPath;

    if (!await isFolderEmpty(basepath, ["node_modules", "dao3.config.json"])) {
        showWarningMessage("文件夹不为空，请使用空目录重试");
        return;
    }

    await skeleton(context, basepath);
    vscode.window.showInformationMessage("脚手架创建完成: " + basepath);
    vscode.commands.executeCommand("ap.userCenterTool.mapTool");
}