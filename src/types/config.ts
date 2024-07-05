import { DeepPartial } from "./util";

export type PackageConfig = Record<string, any> & {
    "ArenaPro-File": {
        "typescript": {
            "temp": string;
            "server": string;
            "client": string;
        };
    };
    "ArenaPro-Map": {
        "mapId": string;
        "editHash": string;
    };
};

export type UserPackageConfig = DeepPartial<PackageConfig>;


