import { DeepPartial } from "./util";

export type PackageConfig = Record<string, any> & {
    "file": {
        "typescript": {
            "temp": string;
            "server": string;
            "client": string;
        };
        "userAgent": string;
        /**
         * @internal
         */
        "dev"?: boolean;
        "development"?: boolean;
    };
    "map": {
        "id": string;
        "editHash": string;
        "playHash": string;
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
            "server": "./server",
            "client": "./client"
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


