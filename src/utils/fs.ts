import fs from "fs/promises";
import path from "path";

/**
 * tranverse folder
 * @param dirPath dir path
 * @returns file paths
 */
async function traverseFolder(dirPath: string): Promise<string[]> {
    const files = await fs.readdir(dirPath);
    const result: string[] = [];
    for (const file of files) {
        const filePath = path.join(dirPath, file);
        const stat = await fs.stat(filePath);
        if (stat.isDirectory()) {
            const subFiles = await traverseFolder(filePath);
            result.push(...subFiles);
        } else {
            result.push(filePath);
        }
    }
    return result;
}

async function copyFile(src: string, dest: string): Promise<void> {
    return await fs.copyFile(src, dest);
}

async function readFile(filePath: string): Promise<string> {
    return await fs.readFile(filePath, "utf-8");
}

async function writeFile(filePath: string, data: string): Promise<void> {
    return await fs.writeFile(filePath, data);
}

async function updateFile(filePath: string, cb: (data: string) => string | Promise<string>): Promise<void> {
    const data = await readFile(filePath);
    const newData = await cb(data);
    await writeFile(filePath, newData);
    return;
}

export {
    traverseFolder,
    copyFile,
    writeFile,
    updateFile
};