import { auth, Box3Post } from "../util/request";
import { BodyInit } from "../types/request";
import { concatString, tasks } from "../util/data";
import { FolderReader } from "./translate";
import { showErrorMessage } from "../util/vscode/message";

import FormData from "form-data";
import axios from "axios";

type ClientConfig = {
    token: string;
    mapId: string;
    dev: boolean;
    folderReader: FolderReader;
    ua?: string;
};

class Client {
    static BASE_URL = "https://code-api-pc.dao3.fun";
    static BASE_URL_DEV = "https://staging-code-api-pc.dao3.fun";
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

    async updateFile(type: keyof typeof Client.FileMetas, content: string | Buffer): Promise<true | Error> {
        const fileMeta = Client.FileMetas[type];
        const fileContent = Buffer.isBuffer(content) ? content : Buffer.from(content, "utf-8");

        const formData = new FormData();
        formData.append("mapId", this.config.mapId.toString());
        formData.append("name", fileMeta.file);
        formData.append("type", type.toString());
        formData.append("file", fileContent, {
            filename: fileMeta.file,
            contentType: 'application/javascript',
        });

        console.log("mapId", this.config.mapId);
        console.log("name", fileMeta.file);
        console.log("type", type.toString());
        console.log("file", fileContent.toString());

        return new Promise((resolve, reject) => {
            
            console.log({
                method: "post",
                url: Client.BASE_URL + Client.Endpoints.update,
                headers: {
                    'Authorization': auth,
                    'X-Dao-Ua': this.config.ua || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 Edg/126.0.0.0'
                },
                data: formData,
                maxBodyLength: Infinity
            });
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
                console.log(res);

                const data = res.data;
                if (res.status !== 200 || data.code !== 200) { throw new Error("Failed to update file with " + data.code + "\n" + data.message); }
                resolve(true);
            }).catch((error) => {
                console.log(error);
                reject((error instanceof Error) ? error : new Error("Failed to update file: " + error));
            });
        });

    }
    async updateAllFiles(files: [string | Buffer, string | Buffer]): Promise<void> {
        let res = await tasks(files.map((content, type) => () => this.updateFile(type as 0 | 1, content)));
        if (res.some((v) => v instanceof Error)) {
            showErrorMessage("Failed to update files: " + res.map((v) => v instanceof Error ? v.message : "").join(", "));
            throw new Error("Failed to update files: " + res.map((v) => v instanceof Error ? v.message : "").join(", "));
        }
    }

    get token() {
        return auth;
    }

    /**
     * 构建请求
     * @private
     * @param endpoint 端点，例如Client.Endpoints.update
     * @param data 请求数据
     * @param options 请求配置扩展
     */
    // async request<Request extends BodyInit | undefined = any>(endpoint: string, data: Request, options: RequestInit = {
    //     method: "POST",
    // }): Promise<unknown> {
    //     try {
    //         if (!fetch) {
    //             throw new Error("unable to fetch");
    //         }
    //     } catch {
    //         throw new Error("Fetch is not supported in this environment.");
    //     }
    //     const url = concatString(this.config.dev ? Client.BASE_URL_DEV : Client.BASE_URL, endpoint.startsWith("/") ? endpoint : "/" + endpoint);
    //     const headers = {
    //         "Authorization": this.token,
    //         "X-Dao-Ua": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 Edg/126.0.0.0",
    //         ...(options.headers || {}),
    //     };

    //     console.log(
    //         "Requesting",
    //         url,
    //         "with headers",
    //         headers,
    //         "and data",
    //         data instanceof FormData ? data.getHeaders() : data,
    //         "and options",
    //         options,
    //     );

    //     const response = await fetch(url, {
    //         headers,
    //         body: data,
    //         ...options,
    //     });
    //     if (response.ok) {
    //         let res = await response.json();
    //         console.log(res);
    //         return res;
    //     } else {
    //         console.error(response);
    //         throw new Error(`Request failed with status ${response.status}`);
    //     }
    // }
}

export {
    Client,
};
