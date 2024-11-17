import { escapeHtml, get } from "@ap/util/request";
import * as vscode from "vscode";
import { showErrorMessage, showInformationMessage } from "@ap/util/vscode/message";
import { dao3funNPMPackage } from "@ap/command";

/**
 * 物品接口，扩展了共享的物品属性，添加了描述和ID。
 */
interface Item {
    name: string;
    description: string;
    author: {
        name: string
    } | null;
    links: {
        npm: string
    },
    version: string;
    scope: string;
}

export interface ExtendedQuickPickItem extends vscode.QuickPickItem {
    view: string;
    scope: string;
}



/**
 * 异步获取NPM包列表数组。
 * @returns 返回承诺，解析为数据项数组。
 */
export async function getNPMPackageModelList(q: string): Promise<ExtendedQuickPickItem[] | undefined> {
    const requestOptions = {
        url: "https://www.npmjs.com/search/suggestions?q=" + q,
    };
    /**
     * 发送请求并等待响应。
     */
    const response = await get<Array<Item>>(requestOptions, "神岛npm包");
    /**
     * 检查响应是否成功，如果不成功则返回错误消息。
     */
    if (!response) {
        showErrorMessage(`获取神岛npm包列表时发生错误`);
        return;
    }
    /**+
     * 处理响应数据，映射物品到数据项格式，并转义HTML字符以防止XSS攻击。
     */
    const dataSource: ExtendedQuickPickItem[] = response.map((item: Item) => ({
        label: `${item.name}`,
        description: "v" + item.version + " | " + escapeHtml(item.author?.name || '暂无'),
        detail: `${escapeHtml(item.description)}`,
        view: item.links.npm,
        scope: item.scope
    }));
    dao3funNPMPackage.description = `共${dataSource.length}项`;
    return dataSource;
}


