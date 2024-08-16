import { auth, Box3Post } from "../util/request";
import { BodyInit } from "../types/request";
import { concatString, tasks } from "../util/data";
import { FolderReader } from "./translate";
import { showErrorMessage } from "../util/vscode/message";

import FormData from "form-data";
import axios from "axios";

import { PackageConfig } from "src/types/config";
type ClientConfig = {
    token: string;
    mapId: string;
    dev: boolean;
    folderReader: FolderReader;
    ua?: string;
};

class Client {
    static BASE_URL = "https://code-api-pc.dao3.fun";
    static Endpoints = {
        update: "/open/script/save-or-update",
    };
    static FileMetas = {
        0: {
            file: "_server_bundle.js",
        },
        1: {
            file: "_client_bundle.js",
        },
    };

    constructor(protected config: ClientConfig) { }

    async updateFile(type: keyof typeof Client.FileMetas, content: string | Buffer, arenaProServerOutputName: string | undefined, arenaProClientOutputName: string | undefined): Promise<true | Error> {
        const fileMeta = Client.FileMetas[type];;
        if (arenaProServerOutputName && arenaProClientOutputName) {
            if (type === 0) {
                fileMeta.file = arenaProServerOutputName;
            } else if (type === 1) {
                fileMeta.file = arenaProClientOutputName;
            }
        }

        const fileContent = Buffer.isBuffer(content) ? content : Buffer.from(content, "utf-8");

        const formData = new FormData();
        formData.append("mapId", this.config.mapId.toString());
        formData.append("name", fileMeta.file);
        formData.append("type", type.toString());
        formData.append("file", fileContent, {
            filename: fileMeta.file,
            contentType: 'application/javascript',
        });

        return new Promise((resolve, reject) => {
            axios({
                method: "post",
                url: Client.BASE_URL + Client.Endpoints.update,
                headers: {
                    'Authorization': auth,
                    'X-Dao-Ua': this.config.ua || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 Edg/126.0.0.0'
                },
                data: formData,
                maxBodyLength: Infinity
            }).then((res) => {
                const data = res.data;
                if (res.status !== 200 || data.code !== 200) { throw new Error("Failed to update file with " + data.code + "\n" + data.message); }
                resolve(true);
            }).catch((error) => {
                console.log(error);
                reject((error instanceof Error) ? error : new Error("Failed to update file: " + error));
            });
        });

    }
    async updateAllFiles(files: [string | Buffer, string | Buffer], server: string | undefined, client: string | undefined): Promise<void> {
        let res = await tasks(files.map((content, type) => () => this.updateFile(type as 0 | 1, content, server, client)));
        if (res.some((v) => v instanceof Error)) {
            showErrorMessage("Failed to update files: " + res.map((v) => v instanceof Error ? v.message : "").join(", "));
            throw new Error("Failed to update files: " + res.map((v) => v instanceof Error ? v.message : "").join(", "));
        }
    }

    get token() {
        return auth;
    }

}

export {
    Client,
};
