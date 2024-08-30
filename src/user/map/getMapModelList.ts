import { Box3Get, escapeHtml } from "../../util/request";
import * as vscode from "vscode";
import { showErrorMessage, showInformationMessage } from "../../util/vscode/message";
import { auth } from "../../util/request";
import { updatePackageJson, getPackageJson } from '../../util/packageJson';
import { arenaErrorMsg } from "../../util/vscode/errorMsg";
import { CommandId } from "../../command";
import insertCode from "../../util/vscode/insertCode";
import { PackageConfig } from '../../types/config';
/**
 * 物品接口，扩展了共享的物品属性，添加了描述和ID。
 */
interface Item {
    modelName: string;
    describe: string;
    modelId: number;
    modelDescription: string;
}

export interface ExtendedQuickPickItem extends vscode.QuickPickItem {
    type?: number;
}



/**
 * 异步获取扩展地图列表数组。
 * @returns 返回承诺，解析为数据项数组。
 */
export async function getBox3MapModelList(): Promise<ExtendedQuickPickItem[] | undefined> {
    return getPackageJson<PackageConfig>('map')
        .then(async (packageJson) => {
            if (packageJson) {
                const mapId = packageJson.id;
                if (mapId) {
                    const requestOptions = {
                        url: "engine/models?modelType=2&mapId=" + mapId + "&containerMode=edit&limit=100&orderBy=2",
                    };
                    /**
                     * 发送请求并等待响应。
                     */
                    const response = await Box3Get(requestOptions);
                    /**
                     * 检查响应是否成功，如果不成功则返回错误消息。
                     */
                    if (!response || response.code !== 200) {
                        showErrorMessage(`获取地图模型失败: ${response?.code}`);
                        return [];
                    }
                    /**+
                     * 处理响应数据，映射物品到数据项格式，并转义HTML字符以防止XSS攻击。
                     */
                    const dataSource: ExtendedQuickPickItem[] = response.data.rows.map((item: Item) => ({
                        label: `${escapeHtml(item.modelName)}`,
                        description: item.modelId.toString(),
                        detail: `${escapeHtml(item.modelDescription)}`,
                    }));
                    return dataSource;
                }
            }
        });
}


export default async function selectBox3MapModelDetail(modal: ExtendedQuickPickItem) {
    insertCode("mesh/" + modal.label + ".vb");
    // try {
    //     const dataSource: ExtendedQuickPickItem[] = [{
    //         label: `插入路径`,
    //         description: `在光标处插入模型路径`,
    //         type: 1
    //     }];
    //     const selectedOption = await vscode.window.showQuickPick(dataSource, {
    //         title: `《${modal.label.trim()}》模型操作`,
    //         matchOnDescription: true,
    //         canPickMany: false,
    //     });

    //     if (selectedOption) {
    //         if (selectedOption.type === 1) {
    //             insertCode("mesh/" + modal.label + ".vb");
    //         }
    //     }

    // } catch (error) {
    //     // 处理可能的用户取消操作或其他异常
    //     showErrorMessage(`选择操作遇到错误: ${error}`);
    // }
}
