import { BodyInit } from "../types/request";
import { concatString } from "../util/data";
import { FolderReader } from "./translate";

import FormData from "form-data";

type ClientConfig = {
    token: string;
    mapId: string;
    dev: boolean;
    folderReader: FolderReader;
};

class Client {
    static BASE_URL = "https://code-api-pc.dao3.fun";
    static BASE_URL_DEV = "https://staging-code-api-pc.dao3.fun";
    static Endpoints = {
        update: "/open/script/save-or-update",
    };
    static FileMetas = {
        0: {
            file: "index.js",
        },
        1: {
            file: "clientIndex.js",
        },
    };

    constructor(protected config: ClientConfig) { }

    async updateFile(type: keyof typeof Client.FileMetas, content: string | Buffer): Promise<void> {
        const fileMeta = Client.FileMetas[type];
        const fileContent = Buffer.isBuffer(content) ? content : Buffer.from(content, "utf-8");

        const formData = new FormData();
        formData.append("mapId", this.config.mapId);
        formData.append("name", fileMeta.file);
        formData.append("type", type.toString());
        formData.append("file", fileContent, {
            filename: fileMeta.file,
            contentType: 'application/javascript',
        });

        await this.request(Client.Endpoints.update, formData, {
            method: "POST",
            headers: {
                ...formData.getHeaders(),
            },
        });
    }
    async updateAllFiles(files: [string | Buffer, string | Buffer]): Promise<void> {
        await Promise.all(files.map((content, type) => this.updateFile(type as 0 | 1, content)));
    }

    /**
     * 构建请求
     * @private
     * @param endpoint 端点，例如Client.Endpoints.update
     * @param data 请求数据
     * @param options 请求配置扩展
     */
    async request<Request extends BodyInit | undefined = any>(endpoint: string, data: Request, options: RequestInit = {
        method: "POST",
    }): Promise<unknown> {
        try {
            if (!fetch) {
                throw new Error("unable to fetch");
            }
        } catch {
            throw new Error("Fetch is not supported in this environment.");
        }
        const url = concatString(this.config.dev ? Client.BASE_URL_DEV : Client.BASE_URL, endpoint.startsWith("/") ? endpoint : "/" + endpoint);
        const headers = {
            "Authorization": this.config.token,
            "X-Dao-Ua": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
            ...(options.headers || {}),
        };

        const response = await fetch(url, {
            headers,
            body: data,
            ...options,
        });
        if (response.ok) {
            return await response.json();
        } else {
            throw new Error(`Request failed with status ${response.status}`);
        }
    }
}

export {
    Client,
};
