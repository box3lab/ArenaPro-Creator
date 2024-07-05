import { PackageScriptsConfig, ScriptsConfig } from "../types/translate";
import { fileName, forEachFile } from "../util/fs";
import path from "path";
import fs from "fs/promises";

import webpack from "webpack";
import { getWebpackConfig } from "./webpack.config";

/**
 * Replace all instances of a keyword in a string with a new string.
 * @param content The content to search and replace in.
 * @param keyword The keyword to search for.
 * @param replace The function to replace the keyword with.
 * @returns The content with all instances of the keyword replaced.
 * @example
 * const content = "const fs = require('fs');";
 * const newContent = importReplacer(content, "require", path => `./${path}.js`);
 */
function requireReplacer(
    content: string,
    replace: (path: string) => string
) {
    if (content.match(/"[^"]*require\(\s*['"][^'"]+['"]\s*\)[^"]*"/g)) {
        throw new Error("Double quotes should not contain require statements.");
    }

    // 匹配require语句
    const requireRegex = /require\(\s*['"]([^'"]+)['"]\s*\)/g;
    return content.replace(requireRegex, (_, path) => {
        return (`require("${replace(path)}")`);
    });
}

function importReplacer(
    content: string,
    replace: (path: string) => string
) {
    // 匹配import语句
    const importRegex = /import\s+((\*\s+as\s+[a-zA-Z_$][a-zA-Z_$0-9]*|[a-zA-Z_$][a-zA-Z_$0-9]*)(\s*,\s*{[^}]+})?|{[^}]+})(\s*from\s*('|")[^'"]+\5)/g;
    const matches = content.match(importRegex);
    if (!matches) { return content; }

    // 更新每个路径
    for (const match of matches) {
        const path = match.match(/('|")[^'"]+\1/);
        if (!path) { continue; }
        content = content.replace(path[0], `"${replace(path[0].slice(1, -1))}"`);
    }

    return content;
}

const JSReplacer = (path: string) => `${path.startsWith("./") ? "" : "./"}${path}.js`;

/**
 * Use this function to solve naming conflicts  
 * names will be suffixed with _1, _2, _3, ... (with no extension)
 * @param paths absolute paths
 */
function resolveConflict(paths: string[]): Map<string, string> {
    const solved = new Map<string, string>();
    paths.forEach(p => {
        const parsed = path.parse(p);
        if (parsed.ext === ".ts") {
            let filename = parsed.name;
            if (solved.has(filename)) { // 如果已经有了这个文件名，就使用别名
                let i = 1;
                while (solved.has(`${filename}_${i}`)) {
                    i++;
                    if (i > 1000) { throw new Error("Cannot solve naming conflict for more than 1000 files."); }
                }
                filename = `${filename}_${i}`;
            }
            solved.set(filename, p);
        }
    });
    return solved;
}

/** 
 * - 编译前准备
 * 1. 创建文件名别名（防止打平目录时文件名冲突）
 *     - 获得每个文件相对于基本目录的相对地址
 *     - 创建别名
 *     - 检查每个文件中的import语句
 *     - 将每个import语句的地址与别名匹配，修改为./${别名}.ts
 *     - ?可能要添加对于动态导入的处理
 *     - 记得提高index和clientIndex的优先级（防止被当成别名）
 * 2. 将修改过import的文件按照别名写入temp
 * 
 * - 编译
 * 
 * - 编译后补丁
 * 1. 修补所有的require语句
 */
class Scripts {
    static createScripts(config: PackageScriptsConfig) {
        const folderReader = FolderReader.getInstance();
        return {
            server: new Scripts({
                baseDir: config.server,
                tempDir: path.resolve(config.temp, "server"),
                folderReader,
                entry: path.resolve(config.server, "index.ts"),
                output: path.resolve(config.temp, "server/dist/index.js"),
            }),
            client: new Scripts({
                baseDir: config.client,
                tempDir: path.resolve(config.temp, "client"),
                folderReader,
                entry: path.resolve(config.client, "clientIndex.ts"),
                output: path.resolve(config.temp, "client/dist/clientIndex.js"),
            }),
        };
    }

    constructor(protected config: ScriptsConfig) { }

    /**
     * 编译前准备
     */
    public async prepare() {
        // 获得每个文件相对于基本目录的相对地址
        const paths = (await this.config.folderReader.getFilePaths(this.config.baseDir))
            .map(p => path.relative(this.config.baseDir, p)); // ex: src/index.ts

        // 将index和clientIndex提前
        ["clientIndex.ts", "index.ts"].forEach(fileName => {
            const index = paths.findIndex(p => p === fileName);
            if (index !== -1) {
                paths.splice(index, 1);
                paths.unshift(fileName);
            }
        });

        // 创建别名
        const solved = resolveConflict(paths);

        // 检查每个文件中的import语句
        const files = await this.replaceImports(solved);

        // 将修改过import的文件按照别名写入temp
        await this.config.folderReader.createDir(this.config.tempDir);
        await Promise.all([...files.entries()].map(async ([name, content]) => {
            const filePath = path.resolve(this.config.tempDir, name);
            await this.config.folderReader.createDir(path.dirname(filePath));

            return await this.config.folderReader.writeFile(`${filePath}.ts`, content);
        }));
    }
    async replaceImports(solved: Map<string, string>): Promise<Map<string, string>> {
        const files = new Map<string, string>();
        for (const [name, filePath] of solved.entries()) {
            const content = await this.config.folderReader.readFile(path.resolve(this.config.baseDir, filePath));
            const relativeImportee = path.resolve(this.config.baseDir, filePath);
            const newContent = importReplacer(content, (p) => {
                if (!p.startsWith(".")) {
                    throw new Error(`Imported module ${p} is not allowed.`);
                }

                const relativeImported = path.resolve(path.parse(relativeImportee).dir, p) + ".ts";
                if (path.relative(this.config.baseDir, relativeImported).startsWith("..")) {
                    throw new Error(`Imported file ${relativeImported} is outside of the base directory.`);
                }

                for (const [alias, pa] of solved.entries()) {
                    const relativeAlias = path.resolve(this.config.baseDir, pa);
                    if (relativeImported === relativeAlias) {
                        return `./${alias}`;
                    }
                }
                return p;
            });
            files.set(name, newContent);
        }
        return files;
    }
    public async pack(): Promise<string> {
        const compiler = webpack(getWebpackConfig({
            entry: this.config.entry,
            dist: path.parse(this.config.output).dir,
            filename: fileName(this.config.output),
            mode: "production"
        }));
        await this.writeTSConfig();
        return new Promise<string>((resolve, reject) => {
            compiler.run((err, stats) => {
                if (err) {
                    reject(err);
                }
                if (!stats || stats.hasErrors()) {
                    reject((stats || "").toString({
                        colors: true,
                    }));
                }
                resolve(path.resolve(this.config.output));
            });
        });
    }
    async writeTSConfig() {
        const tsconfig = {
            "compilerOptions": {
                "target": "ESNext",
                "module": "commonjs",
                "outDir": "./dist",
                "strict": true,
                "esModuleInterop": true,
                "skipLibCheck": true,
                "forceConsistentCasingInFileNames": true,
                "moduleResolution": "node",
                "baseUrl": "./",
                "rootDir": "./",
            }
        };
        return await this.config.folderReader.writeFile(path.resolve(this.config.tempDir, "tsconfig.json"), JSON.stringify(tsconfig, null, 4));
    }

}

class FolderReader {
    static instance: FolderReader;
    static getInstance() {
        if (!FolderReader.instance) {
            FolderReader.instance = new FolderReader();
        }
        return FolderReader.instance;
    }
    constructor() { }

    async getFilePaths(dirPath: string): Promise<string[]> {
        return await forEachFile(dirPath);
    }
    async writeFile(filePath: string, data: string): Promise<void> {
        return await fs.writeFile(filePath, data);
    }
    async createDir(dirPath: string): Promise<void> {
        return void await fs.mkdir(dirPath, { recursive: true });
    }
    async forEachFile(dirPath: string, cb: (path: string) => any): Promise<void> {
        return void await forEachFile(dirPath, cb);
    }
    async readFile(filePath: string): Promise<string> {
        return (await fs.readFile(filePath, "utf-8")).toString();
    }
}

export {
    Scripts,
    FolderReader,
    requireReplacer,
    importReplacer,
    JSReplacer,
    resolveConflict,
};
