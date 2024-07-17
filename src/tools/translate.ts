import { PackageScriptsConfig, ScriptsConfig } from "../types/translate";
import { areFoldersOverlapping, fileName, forEachFile, isFileExists } from "../util/fs";
import { getWebpackConfig } from "./webpack.config";
import { isAllInstalledInNpm, Logger, mergeObject } from "../util/data";
import { showErrorMessage, showProgress, showWarningMessage, tscErrorMsg } from "../util/vscode/message";
import AppConfig from "./config";

import { spawn } from 'child_process';
import path from "path";
import fs from "fs/promises";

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
    const importRegex = /import\s+((\*\s+as\s+[a-zA-Z_$][a-zA-Z_$0-9]*|[a-zA-Z_$][a-zA-Z_$0-9]*)(\s*,\s*{[^}]+}|\s*,\s*[\s\S]+?)?|{[\s\S]+?})(\s*from\s*('|")[^'"]+\5)/g;
    const matches = content.match(importRegex);
    if (!matches) { return content; }

    // 更新每个路径
    for (const match of matches) {
        const path = match.match(/('|")[^'"]+\1/);
        if (!path) { continue; }
        content = content.replace(path[0], `"${replace(path[0].slice(1, -1))}"`);
    }

    const dynamicImportRegex = /import\(\s*['"]([^'"]+)['"]\s*\)(?![^"']*['"])/g;
    const dynamicMatches = content.match(dynamicImportRegex);
    if (dynamicMatches?.length) {
        throw new Error("请不要使用动态导入语句，无法分析路径: " + dynamicMatches[0]);
    }

    return content;
}

const JSReplacer = (path: string) => `${path.startsWith("./") ? "" : "./"}${path}.js`;

/**
 * Use this function to solve naming conflicts  
 * names will be suffixed with _1, _2, _3, ... (with no extension)
 * @param paths absolute paths
 */
function resolveConflict(paths: string[], { allowJs }: { allowJs: boolean | undefined }): Map<string, string> {
    const solved = new Map<string, string>();
    paths.forEach(p => {
        const parsed = path.parse(p);
        if (parsed.ext === ".ts" || (allowJs && parsed.ext === ".js")) {
            let filename = parsed.name + parsed.ext;
            if (solved.has(filename)) { // 如果已经有了这个文件名，就使用别名
                let i = 1, fn = `${filename}_${i}${parsed.ext}`;
                while (solved.has(fn)) {
                    i++;
                    if (i > 1000) { throw new Error("Cannot solve naming conflict for more than 1000 files."); }
                }
                filename = fn;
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
/**
 * @class
 * @classdesc 用于编译和打包ts文件
 * @param {ScriptsConfig} config 配置
 * @example
 * const scripts = Scripts.createScripts({
 *    temp: "./temp",
 *    server: "./server",
 *    client: "./client",
 * });
 */
class Scripts {
    static rootDir = "";
    static setRootDir(dir: string) {
        Scripts.rootDir = dir;
    }
    static Declarations = {
        server: "GameAPI.d.ts",
        client: "ClientAPI.d.ts",
    };
    static createScripts(config: PackageScriptsConfig) {
        // 检查文件夹是否重叠
        if (areFoldersOverlapping(config.client.base, config.server.base)) {
            throw new Error("Client文件夹和Server文件夹需要是不同的文件夹");
        }

        if (!config.allowJs && (!config.server.entry.endsWith(".ts") || !config.client.entry.endsWith(".ts"))) {
            throw new Error("在非混用js/ts的情况下，入口文件必须是ts文件");
        }

        const folderReader = FolderReader.getInstance();
        return {
            server: new Scripts({
                type: "server",
                folderReader,
                development: config.server.development,
                strict: config.strict,
                allowJs: config.allowJs,
                baseDir: config.server.base,
                tempDir: path.resolve(config.temp, "server"),
                entry: path.resolve(config.server.base, config.server.entry),
                output: path.resolve(config.temp, "./server/dist/" + fileName(config.server.entry) + ".js"),
                experimental: config.experimental,
                tsconfig: config.tsconfig,
                types: config.types,
            }),
            client: new Scripts({
                type: "client",
                folderReader,
                development: config.client.development,
                strict: config.strict,
                allowJs: config.allowJs,
                baseDir: config.client.base,
                tempDir: path.resolve(config.temp, "client"),
                entry: path.resolve(config.client.base, config.client.entry),
                output: path.resolve(config.temp, "./client/dist/", fileName(config.client.entry) + ".js"),
                experimental: config.experimental,
                tsconfig: config.tsconfig,
                types: config.types,
            }),
        };
    }

    constructor(protected config: ScriptsConfig) { }

    /**
     * 编译前准备  
     * 1. 创建文件名别名（防止打平目录时文件名冲突）
     * 2. 将修改过import的文件按照别名写入temp
     */
    public async prepare() {
        if (!await isFileExists(this.config.entry)) {
            throw new Error("入口文件不存在: " + this.config.entry);
        }

        if (path.basename(path.dirname(this.config.tempDir)) !== "temp") {
            // 出于安全考虑，用户可能会填错地址或填成父级目录
            throw new Error("temp文件夹的名字必须是temp");
        }

        await this.config.folderReader.createDir(this.config.tempDir);
        await this.config.folderReader.cleanDirContents(this.config.tempDir, [
            AppConfig.extension.compile.tscOutputDir,
            "dist",
        ]);

        // 获得每个文件相对于基本目录的相对地址
        const paths = (await this.config.folderReader.getFilePaths(this.config.baseDir))
            .map(p => path.relative(this.config.baseDir, p)); // ex: src/App.ts

        // 将App和clientApp提前
        [this.config.entry].forEach(fileName => {
            const index = paths.findIndex(p => p === fileName);
            if (index !== -1) {
                paths.splice(index, 1);
                paths.unshift(fileName);
            }
        });

        // 创建别名
        const solved = resolveConflict(paths, {
            allowJs: this.config.allowJs,
        });
        console.log(Object.fromEntries(solved.entries()));

        // 检查每个文件中的import语句
        const files = await this.replaceImports(solved);

        // 将修改过import的文件按照别名写入temp
        await this.config.folderReader.createDir(this.config.tempDir);
        await Promise.all([...files.entries()].map(async ([name, content]) => {
            const filePath = path.resolve(this.config.tempDir, name);
            await this.config.folderReader.createDir(path.dirname(filePath));

            return await this.config.folderReader.writeFile(`${filePath}`, content);
        }));
    }
    async replaceImports(solved: Map<string, string>): Promise<Map<string, string>> {
        const files = new Map<string, string>();
        const extMap = new Map<string, string>([[".ts", ""], [".js", ".js"]]);
        for (const [name, filePath] of solved.entries()) {
            const content = await this.config.folderReader.readFile(path.resolve(this.config.baseDir, filePath));
            const relativeImportee = path.resolve(this.config.baseDir, filePath);
            const newContent = importReplacer(content, (p) => {

                if (!p.startsWith(".")) {
                    if (this.config.experimental?.allowNodeModules) {
                        return p;
                    } else {
                        throw new Error(`导入模块 ${p} 是不允许的`);
                    }
                }

                const relativeImported = path.resolve(path.parse(relativeImportee).dir, p) + ".ts";
                if (path.relative(this.config.baseDir, relativeImported).startsWith("..")) {
                    throw new Error(`导入文件 ${relativeImported} 超出允许的范围: ${this.config.baseDir}`);
                }

                for (const [alias, pa] of solved.entries()) {
                    const relativeAlias = path.resolve(this.config.baseDir, pa);
                    if (relativeImported === relativeAlias) {
                        const filename = path.parse(pa).name;
                        const ext = extMap.get(path.parse(pa).ext);
                        return `./${filename}${ext}`;
                    }
                }
                return p;
            });
            files.set(name, newContent);
        }
        return files;
    }
    /**
     * 编译并且打包
     * @returns 打包后的文件路径
     */
    public async pack(): Promise<string> {
        // 由于ts对于rootDir的要求，需要临时写入tsconfig.json
        await this.writeTSConfig();
        await this.config.folderReader.createDir(path.resolve(this.config.tempDir, ".log"));
        await this.config.folderReader.createDir(path.resolve(this.config.tempDir, AppConfig.extension.compile.tscOutputDir));

        const logFile = path.resolve(this.config.tempDir, ".log", Date.now() + "_typescript-log.log");
        const logger = new Logger("TypeScript Compiler", logFile);

        try {
            const tasks: Promise<void>[] = [];

            const tscProcess = spawn('npx', ['tsc', '--project', path.resolve(this.config.tempDir, "tsconfig.json")], {
                cwd: this.config.tempDir,
                shell: true,
            });

            await new Promise<void>((resolve, reject) => {
                tscProcess.stdout.on('data', (data) => {
                    console.log('stdout:', data.toString());
                    if (data.toString().includes(":error TS")) {
                        tasks.push(logger.error(data.toString()));
                    } else {
                        tasks.push(logger.info(data.toString()));
                    }
                });
                tscProcess.on('close', (code) => {
                    if (code === 0) {
                        resolve();
                        tasks.push(logger.info('tsc编译结束'));
                    } else {
                        reject(new Error('tsc编译失败，退出码: ' + code));
                        tasks.push(logger.error('tsc编译失败，退出码: ' + code));
                        tscErrorMsg(logFile);
                    }
                });
                tscProcess.stderr.on('data', (data) => {
                    console.error('stderr:', data.toString());
                    showErrorMessage(data.toString());
                    tasks.push(logger.error(data.toString()));
                    reject(new Error('tsc编译失败: ' + data.toString()));
                });
            });
            await Promise.all(tasks);
        } catch (error) {
            showErrorMessage("tsc编译失败: " + error);
            throw new Error('tsc编译失败: ' + error);
        }

        // 替换所有的require语句
        const filePaths = (await this.config.folderReader.getFilePaths(this.config.tempDir))
            .filter(p => p.endsWith(".js"));
        await this.addExtensions(filePaths);

        // webpack打包
        const isClient = path.basename(this.config.tempDir) === "client";
        const webpackConfig = getWebpackConfig({
            entry: path.resolve(this.config.tempDir, AppConfig.extension.compile.tscOutputDir, path.parse(this.config.entry).name + ".js"),
            dist: path.parse(this.config.output).dir,
            filename: fileName(this.config.output),
            mode: this.config.development ? "development" : "production",
            ...(isClient ? { libraryTarget: "module" } : {})
        }, {
            optimization: {
                minimize: !this.config.development,
            },
            ...(isClient ? {
                experiments: {
                    outputModule: true,
                },
                output: {
                    chunkFormat: 'module',
                    path: path.parse(this.config.output).dir,
                    filename: fileName(this.config.output),
                    libraryTarget: "module",
                }
            } : {}),
            cache: {
                type: "filesystem",
                cacheDirectory: path.resolve(this.config.tempDir, ".cache"),
            },
            resolve: {
                extensions: [".js"],
                ...(this.config.experimental?.allowNodeModules ? {
                    modules: [
                        "node_modules",
                        path.resolve(this.config.baseDir, "node_modules"),
                    ]
                } : {})
            },
        });

        console.log("Webpack config:", webpackConfig);

        // 由于TerserPlugin的问题，需要使用webpack-cli
        await this.config.folderReader.writeFile(
            path.resolve(this.config.tempDir, "webpack.config.js"),
            this.configToString(
                webpackConfig as any,
            )
        );
        await this.config.folderReader.createDir(path.resolve(this.config.tempDir, "dist"));

        return await this.webpackProcess();
    }
    async installRequirements() {
        return await this.installPackage(AppConfig.extension.compile.requirements);
    }
    protected async installPackage(name: string | string[]) {
        const rootDir = path.resolve(Scripts.rootDir);
        if (await isAllInstalledInNpm(Array.isArray(name) ? name : [name], rootDir)) {
            return Promise.resolve();
        }
        return await new Promise<void>(async (resolve, reject) => {
            const required = Array.isArray(name) ? name : [name];
            console.log("Installing", required.join(", "), "in", rootDir);
            const npmProcess = spawn('npm', ['install', '-D', ...required], { cwd: rootDir, shell: true });

            npmProcess.stdout.on('data', (data) => {
                console.log(`stdout: ${data}`);
            });

            npmProcess.stderr.on('data', (data) => {
                console.error(`stderr: ${data}`);
            });

            npmProcess.on('error', (err) => {
                console.error(`Failed to start subprocess: ${err}`);
                reject(err);
            });

            npmProcess.on('close', (code) => {
                console.log(`child process exited with code ${code}`);
                if (code === 0) {
                    resolve();
                } else {
                    reject(new Error("安装失败"));
                }
            });

            npmProcess.on('exit', (code) => {
                console.log(`child process exited with code ${code}`);
            });
        });
    }

    async webpackProcess() {
        return new Promise<string>(async (resolve) => {
            showProgress("正在运行Webpack", async (progress) => {
                progress.report({ message: "正在运行Webpack" });
                const webpackProcess = spawn('npx', ['webpack', '--config', path.resolve(this.config.tempDir, "webpack.config.js")], { shell: true, cwd: this.config.tempDir });
                webpackProcess.stdout.on('data', (data) => {
                    console.log(`stdout: ${data}`);
                });
                webpackProcess.stderr.on('data', (data) => {
                    console.error(`stderr: ${data}`);
                });
                webpackProcess.on('close', (code) => {
                    console.log(`child process exited with code ${code}`);
                    resolve(path.resolve(this.config.output));
                });
            });
        });
    }
    async writeTSConfig() {
        if (this.config.strict === false) {
            showWarningMessage("TS严格模式为假，将不会有类型检查。");
        }
        const tsconfig = {
            "compilerOptions": {
                "target": "ESNext",
                "module": "commonjs",
                "strict": true,
                "esModuleInterop": true,
                "skipLibCheck": true,
                "forceConsistentCasingInFileNames": true,
                "moduleResolution": "node",
                "baseUrl": "./",
                "rootDir": "./",
                "outDir": path.resolve(this.config.tempDir, AppConfig.extension.compile.tscOutputDir),
                "declaration": true,
                ...(this.config.strict === false ? {
                    "esModuleInterop": true,
                    "skipLibCheck": true,
                    "forceConsistentCasingInFileNames": true,
                    "moduleResolution": "node",
                    "baseUrl": "./",
                    "rootDir": "./",
                    "declaration": true,
                    "strict": false,
                    "noImplicitAny": false,
                    "strictNullChecks": false,
                    "strictFunctionTypes": false,
                    "strictPropertyInitialization": false,
                    "noImplicitThis": false,
                    "alwaysStrict": false,
                    "noImplicitReturns": false,
                    "noFallthroughCasesInSwitch": false,
                    "noUnusedLocals": false,
                    "noUnusedParameters": false,
                    "noImplicitOverride": false,
                    "noPropertyAccessFromIndexSignature": false,
                    "strictBindCallApply": false,
                    "stripInternal": false,
                } : {}),
                allowJs: this.config.allowJs,
            },
            "include": [
                "./**/*.ts",
                "./**/*.d.ts",
                ...(this.config.allowJs ? ["./**/*.js"] : [])
            ],
            "exclude": [
                "node_modules"
            ],
            "types": [
                path.resolve(this.config.tempDir, Scripts.Declarations[this.config.type]),
                ...this.config.types
            ]
        };
        const config = mergeObject(tsconfig as any, this.config.tsconfig as any);
        return await this.config.folderReader.writeFile(path.resolve(this.config.tempDir, "tsconfig.json"), JSON.stringify(config, null, 4));
    }
    async addExtensions(filePaths: string[]) {
        await Promise.all(filePaths.map(async p => {
            const content = await this.config.folderReader.readFile(p);
            const newContent = requireReplacer(content, p => p.startsWith(".") ? JSReplacer(p) : p);

            console.log("Writing file:", p);
            return await this.config.folderReader.writeFile(p, newContent);
        }));
    }
    public async readDist(): Promise<Buffer> {
        return await this.config.folderReader.readRaw(path.resolve(this.config.output));
    }

    configToString(config: Record<string, Object | number | string | String | any[] | RegExp>, content?: string): string {
        const head = (content || "") + "\n" + "module.exports = ";
        const body = JSON.stringify(config, (_, value) => {
            if (value instanceof RegExp) {
                return `__REGEXP__${value.toString()}__REGEXP__`;
            } else if (value instanceof String) {
                return `__STRING__${value.toString()}__STRING__`;
            }
            return value;
        }, 4);

        // 替换标记为字符串和正则表达式的部分
        const finalBody = body
            .replace(/"__STRING__(.*?)__STRING__"/g, (match, p1) => p1)
            .replace(/"__REGEXP__(.*?)__REGEXP__"/g, (match, p1) => p1);

        return head + finalBody + ";\n";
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
    async cleanDirContents(dirPath: string, includedFolders: (string)[]): Promise<void> {
        const files = await fs.readdir(dirPath);
        for (const file of files) {
            const filePath = path.join(dirPath, file);
            const stat = await fs.stat(filePath);
            if (stat.isFile()) {
                await fs.rm(filePath, { force: true });
            } else if (stat.isDirectory() && includedFolders.includes(file)) {
                await fs.rm(filePath, { force: true, recursive: true });
            }
        }
    }
    async readRaw(filePath: string): Promise<Buffer> {
        return await fs.readFile(filePath);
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
