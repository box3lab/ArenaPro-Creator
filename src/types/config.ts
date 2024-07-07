import { DeepPartial } from "./util";

export type PackageConfig = Record<string, any> & {
    "file": {
        "typescript": {
            "temp": string;
            "server": string;
            "client": string;
        };
        "userAgent": string;
    };
    "map": {
        "mapId": string;
        "editHash": string;
        "playHash": string;
        "dev"?: boolean;
    };
};

export type UserPackageConfig = DeepPartial<PackageConfig>;


