import { DeepPartial } from "./util";

export type PackageConfig = Record<string, any> & {
    "file": {
        "typescript": {
            "server": {
                base: string;
                entry?: string;
                development?: boolean;
            },
            "client": {
                base: string;
                entry?: string;
                development?: boolean;
            },
            types?: string[];
        };
        "userAgent": string;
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
            "server": {
                base: "./server"
            },
            "client": {
                base: "./client"
            }
        },
        "userAgent": "",
    },
    "map": {
        "id": "",
        "editHash": "",
        "playHash": ""
    }
};
export type UserPackageConfig = DeepPartial<PackageConfig>;


