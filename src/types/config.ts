import { DeepPartial } from "./util";

export type PackageConfig = Record<string, any> & {
    "file": {
        "typescript": {
            "temp": string;
            "server": string;
            "client": string;
        };
        "userAgent": string;
        "dev"?: boolean;
    };
    "map": {
        "id": string;
        "editHash": string;
        "playHash": string;
    };
};

export type UserPackageConfig = DeepPartial<PackageConfig>;


