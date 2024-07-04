import { BodyInit } from "../types/request";
import { concatString } from "../util/data";
import { FolderReader } from "./translate";

type ClientConfig = {
    token: string;
    mapId: string;
    dev: boolean;
    folderReader: FolderReader;
};

/**
 * @deprecated 改用@/util/request.ts
 */
class Client {
    static BASE_URL = "";
    static BASE_URL_DEV = "";
    static Endpoints = {
        update: "",
    };

    constructor(protected config: ClientConfig) {}

    async updateFile() {} // @TODO: Implement this method
    async updateAllFiles() {} // @TODO: Implement this method
    async constructFormData() {} // @TODO: Implement this method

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
