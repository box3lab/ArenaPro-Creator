import { DeepPartial } from "./util";

export type PackageConfig = Record<string, any> & {
    "ArenaPro-File": {
        "typescript": {
            "temp": string;
            "server": string;
            "client": string;
        };
        "userAgent": string;
    };
    "ArenaPro-Map": {
        "mapId": string;
        "editHash": string;
        "dev"?: boolean;
    };
};

export type UserPackageConfig = DeepPartial<PackageConfig>;


