import type { FolderReader } from "../tools/translate";
import { PackageConfig } from "./config";

export type PackageScriptsConfig = {
    temp: string;
    server: {
        /**
         * 绝对路径
         */
        base: string;
        entry: string;
        development: boolean;
    }
    /**@deprecated */
    serverEntry?: string;
    client: {
        /**
         * 绝对路径
         */
        base: string;
        entry: string;
        development: boolean;
    }
    /**@deprecated */
    clientEntry?: string;
    /**@deprecated */
    development?: boolean;
    strict?: boolean;
    allowJs?: boolean;
    experimental?: Partial<PackageConfig["file"]["experimental"]>;
    tsconfig?: Record<string, any>;
    types: string[];
};

export type ScriptsConfig = {
    /**
     * 基本目录，ts项目根目录  
     * **要求绝对路径！！！**
     */
    baseDir: string;
    /**
     * 临时目录
     */
    tempDir: string;
    /**
     * 输出目录，打包后的js目录
     * @deprecated
     */
    distDir?: string;
    /**
     * 目录阅读器
     */
    folderReader: FolderReader,
    /**
     * 项目入口文件
     */
    entry: string;
    /**
     * 输出文件
     */
    output: string;
    /**
     * 是否为开发模式
     */
    development?: boolean;
    type: "server" | "client";
    strict?: boolean;
    allowJs?: boolean;
    experimental?: Partial<PackageConfig["file"]["experimental"]>;
    tsconfig?: Record<string, any>;
    types: string[];
};
