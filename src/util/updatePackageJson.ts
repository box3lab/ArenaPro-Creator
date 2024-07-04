import * as vscode from "vscode";
import * as fs from 'fs';
import { promisify } from 'util';
import path from 'path';

const readFileAsync = promisify(fs.readFile);
const writeFileAsync = promisify(fs.writeFile);
const accessAsync = promisify(fs.access);

/**
 * 更新 package.json 文件中的特定属性。
 * @param key 要更新的属性键。
 * @param value 要更新的属性值。
 * @returns 返回一个 Promise，表示文件更新操作是否成功。
 */
export default async function updatePackageJson(key: string, value: any): Promise<string | void> {
    // 检查工作区是否配置了文件夹
    if (!vscode.workspace.workspaceFolders || vscode.workspace.workspaceFolders.length === 0) {
        console.error('请在工作区中打开至少一个文件夹。');
        return;
    }

    // 获取工作区根路径，使用 path.join 确保路径在不同操作系统上的兼容性
    const workspaceFolder = vscode.workspace.workspaceFolders[0].uri.fsPath;
    const filePath = path.join(workspaceFolder, 'package.json');
    if (typeof key !== 'string' || key.trim() === '') {
        console.error('键名不合法');
        return;
    }
    // 判断该文件是否存在
    if (!await checkFileExists(filePath)) {
        try {
            return await writeFileAsync(filePath, JSON.stringify({ key: value }, null, 2));
        } catch (writeError) {
            console.error('创建 package.json 时发生错误:', writeError);
            return;
        }
    }
    let fileContent: string;
    try {
        // 读取 package.json 文件
        fileContent = await readFileAsync(filePath, 'utf8');
    } catch (err) {
        console.error('更新 package.json 时发生错误:', err);
        return;
    }
    // 将读取的 JSON 字符串解析为 JavaScript 对象
    let json: any;
    try {
        json = JSON.parse(fileContent);
    } catch (parseError) {
        console.error('解析 package.json 时发生错误:', parseError);
        return;
    }

    json[key] = value;

    // 将修改后的对象重新转换为 JSON 字符串
    const updatedContent = JSON.stringify(json, null, 2);

    // 覆盖写回文件
    try {
        return await writeFileAsync(filePath, updatedContent);
    } catch (writeError) {
        console.error('写回 package.json 时发生错误:', writeError);
        return;
    }
}

async function checkFileExists(filePath: string): Promise<boolean> {
    try {
        // 使用fs.access尝试访问文件，如果文件存在且可访问，该操作会成功
        await accessAsync(filePath, fs.constants.F_OK);
        return true;
    } catch (error) {
        return false;
    }
}