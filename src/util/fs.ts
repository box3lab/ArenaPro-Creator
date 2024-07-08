import fs from "fs/promises";
import path from "path";

/**
 * Recursively iterate over all files in a directory and its subdirectories.  
 * returns a list of all file paths. (absolute path)
 */
async function forEachFile(dirPath: string, cb?: (path: string) => any): Promise<string[]> {
    const files = await fs.readdir(dirPath);
    const result: string[] = [];
    for (const file of files) {
        const filePath = path.join(dirPath, file);
        const stat = await fs.stat(filePath);
        if (stat.isDirectory()) {
            const subFiles = await forEachFile(filePath);
            result.push(...subFiles);
        } else {
            result.push(filePath);
        }
        if (cb) {
            cb(filePath);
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

async function createDirAndWriteFile(filePath: string, data: string): Promise<void> {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    return await writeFile(filePath, data);
}

async function createDirIfNotExists(dirPath: string): Promise<void> {
    try {
        await fs.access(dirPath);
    } catch (e) {
        await fs.mkdir(dirPath, { recursive: true });
    }
}

async function updateFile(filePath: string, cb: (data: string) => string | Promise<string>): Promise<string> {
    const data = await readFile(filePath);
    const newData = await cb(data);
    await writeFile(filePath, newData);
    return newData;
}

function fileName(filePath: string): string {
    return path.basename(filePath);
}

export {
    forEachFile,
    copyFile,
    writeFile,
    updateFile,
    fileName,
    createDirAndWriteFile,
    createDirIfNotExists,
};