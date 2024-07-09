import path from "path";
import { createDirAndWriteFile, createDirIfNotExists, isFolderEmpty } from "../util/fs";
import { showWarningMessage } from "../util/vscode/message";
import * as vscode from "vscode";

enum FileType {
    File = "file",
    Folder = "folder",
}

const Skeleton: {
    type: FileType,
    path: string,
    defaultContent?: string,
}[] = [
        {
            type: FileType.File,
            path: "./package.json",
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
    ];

export async function skeleton(basepath: string) {
    const tasks = [];
    for (const item of Skeleton) {
        const { type, path: p, defaultContent } = item;
        if (type === FileType.File) {
            const filePath = path.resolve(basepath, p);
            tasks.push(createDirAndWriteFile(filePath, defaultContent || ""));
        } else if (type === FileType.Folder) {
            tasks.push(createDirIfNotExists(path.resolve(basepath, p)));
        }
    }
    return await Promise.all(tasks);
}

export async function createSkeleton(filepath: vscode.Uri) {
    if (!filepath) {
        showWarningMessage("请至少打开一个文件夹");
        return;
    }
    const basepath = filepath.fsPath;

    if (!await isFolderEmpty(basepath, ["node_modules", "package.json"])) {
        showWarningMessage("文件夹不为空");
        return;
    }

    await skeleton(basepath);
    vscode.window.showInformationMessage("骨架创建完成: " + basepath);
}


