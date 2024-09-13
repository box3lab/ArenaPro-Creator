import { Box3Get, get } from "../../util/request";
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
 * 异步获取扩展地图UI列表数组。
 * @returns 返回承诺，解析为数据项数组。
 */
export async function getBox3MapUiList(): Promise<Record<string, any> | undefined> {
    return getPackageJson<PackageConfig>('map')
        .then(async (packageJson) => {
            if (packageJson) {
                const mapId = packageJson.id;
                if (mapId) {
                    const requestOptions = {
                        url: "engine/map-group-project?mapId=" + mapId + "&mode=edit",
                    };
                    /**
                     * 发送请求并等待响应。
                     */
                    const response = await Box3Get(requestOptions);
                    /**
                     * 检查响应是否成功，如果不成功则返回错误消息。
                     */
                    if (!response || response.code !== 200) {
                        showErrorMessage(`获取地图UI数据失败: ${response.msg}`);
                        return;
                    }
                    if (!response.data.uiTree) {
                        return;
                    }
                    const requestOptions2 = {
                        url: "https://static.dao3.fun/block/" + response.data.uiTree,
                    };
                    const response2 = await get<Record<string, any>>(requestOptions2);
                    if (!response2) {
                        showErrorMessage(`获取地图UI数据失败`);
                        return;
                    }
                    const requestOptions3 = {
                        url: "engine/default-screen-id?mapId=" + mapId + "&mode=edit",
                    };
                    const response3 = await Box3Get(requestOptions3);
                    if (response3.data) {
                        response2[response3.data].default_ui = true;
                    }
                    return response2;
                }
            }
        });
}
