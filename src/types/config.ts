import { DeepPartial } from "./util";

export type PackageConfig = Record<string, any> & {
    "file": {
        "typescript": {
            /**@deprecated */
            "temp": string;
            "server": {
                base: string;
                entry?: string;
                development?: boolean;
            },
            /**@deprecated */
            "serverEntry"?: string;
            "client": {
                base: string;
                entry?: string;
                development?: boolean;
            },
            /**@deprecated */
            "clientEntry"?: string;
            "strict"?: boolean;
            "tsconfig"?: Record<string, any>;
            types?: string[];
        };
        "userAgent": string;
        /**@deprecated */
        "development"?: boolean;
        "allowJs"?: boolean;
        "experimental"?: {
            "allowNodeModules"?: boolean;
        };
    };
    "map": {
        "id": string;
        "editHash": string;
        "playHash"?: string;
    };
};

/**
 * 初始化配置对象。
 * 
 * 此对象用于配置项目的文件组织结构和一些关键标识信息。
 */
export const initializeConfig: PackageConfig = {
    "file": {
        "typescript": {
            "temp": "./temp",
            "server": {
                base: "./server"
            },
            "client": {
                base: "./client"
            }
        },
        "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 Edg/126.0.0.0",
    },
    "map": {
        "id": "",
        "editHash": "",
        "playHash": ""
    }
};
export type UserPackageConfig = DeepPartial<PackageConfig>;


