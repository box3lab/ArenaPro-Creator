import type { FolderReader } from "../tools/translate";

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
     */
    distDir: string;
    /**
     * 目录阅读器
     */
    folderReader: FolderReader
};
