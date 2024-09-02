import { Box3Get, escapeHtml } from "../../util/request";
import * as vscode from "vscode";
import { showErrorMessage, showInformationMessage } from "../../util/vscode/message";
import { auth } from "../../util/request";
import { updatePackageJson, getPackageJson } from '../../util/packageJson';
import { arenaErrorMsg } from "../../util/vscode/errorMsg";
import { CommandId } from "../../command";
import { PackageConfig } from '../../types/config';
import insertCode from "../../util/vscode/insertCode";
import openInternetImage from '../../webView/img';
/**
 * 物品接口，扩展了共享的物品属性，添加了描述和ID。
 */
interface Item {
    name: string;
    size: number;
    previewImage: string;
}

export interface ExtendedQuickPickItem extends vscode.QuickPickItem {
    view: string;
}



/**
 * 异步获取扩展地图列表数组。
 * @returns 返回承诺，解析为数据项数组。
 */
export async function getBox3MapPhotoList(): Promise<ExtendedQuickPickItem[] | undefined> {
    return getPackageJson<PackageConfig>('map')
        .then(async (packageJson) => {
            if (packageJson) {
                const mapId = packageJson.id;
                if (mapId) {
                    const requestOptions = {
                        url: "engine/photo/list?mapId=" + mapId,
                    };
                    /**
                     * 发送请求并等待响应。
                     */
                    const response = await Box3Get(requestOptions);
                    /**
                     * 检查响应是否成功，如果不成功则返回错误消息。
                     */
                    if (!response || response.code !== 200) {
                        showErrorMessage(`获取地图图片失败: ${response?.msg}`);
                        return [];
                    }
                    /**+
                     * 处理响应数据，映射物品到数据项格式，并转义HTML字符以防止XSS攻击。
                     */
                    const dataSource: ExtendedQuickPickItem[] = response.data.map((item: Item) => ({
                        label: `${escapeHtml(item.name)}`,
                        description: (item.size / 1000).toFixed(2).toString() + "KB",
                        view: "https://assets.box3.fun/engine/m/" + item.previewImage
                    }));
                    return dataSource;
                }
            }
        });
}
