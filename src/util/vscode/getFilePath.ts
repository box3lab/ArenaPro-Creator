
import { tempPath, setTempPath } from "../tempPath";
import selectWorkspace from "./selectWorkspace";
import path from 'path';
import { userCenterToolItems } from "../../user/userCenterTool";
/**
 * 异步获取文件路径。
 * 
 * 根据传入的名称，返回一个临时路径或工作区路径。如果没有传入名称，则直接返回路径；
 * 如果传入了名称，则返回包含名称的路径。
 * 
 * @param name 可选参数，用于指定要获取的文件或目录的名称。
 * @param isCleanPath 可选参数，用于清空临时路径。
 * @returns 返回一个Promise，解析为字符串类型的文件路径或null。
 */
export default async function getFilePath(name?: string, isCleanPath?: boolean): Promise<string | null> {
    if (isCleanPath) {
        setTempPath(null);
        userCenterToolItems[5].description = "暂未配置";
    }
    // 检查是否存在临时路径
    if (tempPath && tempPath.length > 1) {
        // 如果没有传入名称，直接返回临时路径
        if (!name) {
            return tempPath;
        } else {
            // 如果传入了名称，返回临时路径与名称拼接的结果
            return path.join(tempPath, name);
        }
    }
    // 尝试选择一个工作区文件夹
    const workspaceFolder = await selectWorkspace(isCleanPath);
    // 如果选择了工作区文件夹，根据name参数的值决定是否拼接名称
    if (workspaceFolder) {
        setTempPath(workspaceFolder);
        userCenterToolItems[5].description = workspaceFolder;
        if (!name) {
            // 如果没有传入名称，直接返回工作区文件夹路径
            return workspaceFolder;
        } else {
            // 如果传入了名称，返回工作区文件夹路径与名称拼接的结果
            return path.join(workspaceFolder, name);
        }
    }
    // 如果没有选择工作区文件夹，返回null
    return null;
}


