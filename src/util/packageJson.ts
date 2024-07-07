import * as vscode from "vscode";
import * as fs from 'fs';
import { promisify } from 'util';
import path from 'path';
import { showErrorMessage } from "../util/vscode/message";
const readFileAsync = promisify(fs.readFile);
const writeFileAsync = promisify(fs.writeFile);
const BASE_KEY = 'ArenaPro';
/**
 * 检查给定的键是否合法。
 * @param key 要检查的键。
 */
function checkKeyValidity(key: string): boolean {
    return typeof key === 'string' && key.trim() !== '';
}

/**
 * 封装的文件读取和JSON解析函数。
 * @param filePath 文件路径。
 * @returns 解析后的JSON对象，如果失败返回null。
 */
async function readJsonFile(filePath: string): Promise<any> {
    let fileContent: string;
    try {
        fileContent = await readFileAsync(filePath, 'utf8');
    } catch (err) {
        showErrorMessage(`读取 ${filePath} 时发生错误:` + err);
        return null;
    }
    try {
        return JSON.parse(fileContent);
    } catch (parseError) {
        showErrorMessage(`解析 ${filePath} 时发生错误:` + parseError);
        return null;
    }
}

/**
 * 更新 package.json 文件中ArenaPro键下的特定属性。
 * @param key 要更新的属性键。
 * @param value 要更新的属性值。
 * @returns 返回一个 Promise，表示文件更新操作是否成功。
 */
export async function updatePackageJson(key: string, value: any): Promise<string | void> {
    if (!vscode.workspace.workspaceFolders || vscode.workspace.workspaceFolders.length === 0) {
        showErrorMessage('请在工作区中打开至少一个文件夹。');
        return;
    }
    let fileContent: Record<string, any> = {};
    const workspaceFolder = vscode.workspace.workspaceFolders[0].uri.fsPath;
    const filePath = path.join(workspaceFolder, 'package.json');

    if (!checkKeyValidity(key)) {
        showErrorMessage('键名不合法');
        return;
    }


    try {
        // 尝试读取和解析文件，如果文件不存在，将尝试创建它。
        fileContent = await readJsonFile(filePath);
        if (fileContent === null) {
            fileContent = {};
        }
    } catch (err) {
        // 这里捕获的错误是读取文件或解析JSON出错的情况。
        // 对于创建新文件的情况，已在下面的逻辑中处理。
    }

    if (!fileContent) {
        try {
<<<<<<< HEAD
            await writeFileAsync(filePath, JSON.stringify({ BASE_KEY: { key: value } }, null, 4));
=======
            await writeFileAsync(filePath, JSON.stringify({ BASE_KEY: { key: value } }, null, 2));
>>>>>>> b96d4fcff56792825f75914c747c41a76785ac78
            return filePath;
        } catch (writeError) {
            showErrorMessage(`创建 package.json 时发生错误:${writeError}`);
            return;
        }
    }

    fileContent[BASE_KEY][key] = value;
<<<<<<< HEAD
    const updatedContent = JSON.stringify(fileContent, null, 4);
=======
    const updatedContent = JSON.stringify(fileContent, null, 2);
>>>>>>> b96d4fcff56792825f75914c747c41a76785ac78
    try {
        await writeFileAsync(filePath, updatedContent);
        return filePath;
    } catch (writeError) {
        showErrorMessage(`写回 package.json 时发生错误:${writeError}`);
        return;
    }
}


/**
 * 读取 package.json 文件中ArenaPro键下的特定属性。
 * @param key 要更新的属性键。
 * @returns 返回一个 Promise，表示key的值。
 */
export async function getPackageJson(key: string): Promise<Record<string, any> | void> {
    if (!vscode.workspace.workspaceFolders || vscode.workspace.workspaceFolders.length === 0) {
        showErrorMessage('请在工作区中打开至少一个文件夹。');
        return;
    }

    if (!checkKeyValidity(key)) {
        showErrorMessage('键名不合法');
        return;
    }

    const workspaceFolder = vscode.workspace.workspaceFolders[0].uri.fsPath;
    const filePath = path.join(workspaceFolder, 'package.json');
    let fileContent: any = null;
    try {
        fileContent = await readJsonFile(filePath);
    } catch (err) {
        showErrorMessage(`读取 ${filePath} 时发生错误:` + err);
        return;
    }
    if (fileContent) {
        return fileContent[BASE_KEY][key];
    }
}

