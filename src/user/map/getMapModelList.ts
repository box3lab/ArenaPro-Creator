import { Box3Get, Box3Put, escapeHtml } from "../../util/request";
import * as vscode from "vscode";
import { showErrorMessage, showInformationMessage } from "../../util/vscode/message";
import { auth } from "../../util/request";
import { updatePackageJson, getPackageJson } from '../../util/packageJson';
import { arenaErrorMsg } from "../../util/vscode/errorMsg";
import { CommandId } from "../../command";
import insertCode from "../../util/vscode/insertCode";
import { PackageConfig } from '../../types/config';
import openInternetImage from '../../webView/img';

/**
 * 物品接口，扩展了共享的物品属性，添加了描述和ID。
 */
interface Item {
    modelName: string;
    describe: string;
    modelId: number;
    modelDescription: string;
    modelPreviewUrl: string;
}

export interface ExtendedQuickPickItem extends vscode.QuickPickItem {
    type?: number;
    view?: string;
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
                        view: item.modelPreviewUrl
                    }));
                    return dataSource;
                }
            }
        });
}


export default async function selectBox3MapModelDetail(modal: ExtendedQuickPickItem) {
    try {
        const dataSource: ExtendedQuickPickItem[] = [{
            label: `插入路径`,
            type: 1
        }, {
            label: `查看预览图`,
            type: 2
        }, {
            label: `查看模型`,
            type: 4
        }, {
            label: `重命名`,
            type: 5
        }];
        const selectedOption = await vscode.window.showQuickPick(dataSource, {
            title: `《${modal.label.trim()}》模型操作`,
            matchOnDescription: true,
            canPickMany: false,
        });

        if (selectedOption) {
            if (selectedOption.type === 1) {
                insertCode("mesh/" + modal.label + ".vb");
            }
            if (selectedOption.type === 2 && modal.view) {
                openInternetImage(modal.view);
            }
            if (selectedOption.type === 3) {
                vscode.env.openExternal(vscode.Uri.parse('https://dao3.fun/edit-model/' + modal.description));
            }
            if (selectedOption.type === 4) {
                getPackageJson<PackageConfig>('map')
                    .then(async (packageJson) => {
                        if (packageJson) {
                            vscode.env.openExternal(vscode.Uri.parse('https://voxa.dao3.fun/?parentType=engine&token=' + auth + '&modelId=' + modal.description + '&mapId=' + packageJson.id));
                        }
                    });
            }
            if (selectedOption.type === 5) {
                getPackageJson<PackageConfig>('map')
                    .then(async (packageJson) => {
                        if (packageJson) {
                            // 显示输入框
                            const userInput = await vscode.window.showInputBox({
                                prompt: '重命名模型名称',
                                value: modal.label,
                                ignoreFocusOut: false,
                            });

                            if (userInput) {
                                const requestOptions = {
                                    url: "model/project-shared/rename?mapId=" + packageJson.id + "&modelId=" + modal.description + "&modelName=" + userInput,
                                };
                                /**
                                 * 发送请求并等待响应。
                                 */
                                const response = await Box3Put(requestOptions);
                                /**
                                 * 检查响应是否成功，如果不成功则返回错误消息。
                                 */
                                if (!response || response.code !== 200) {
                                    showErrorMessage(`重命名模型失败: ${response.msg}`);
                                    return;
                                }
                                vscode.commands.executeCommand(CommandId.map_treeDataMapModelsRefresh);
                            }
                        }
                    });

            }
        }

    } catch (error) {
        // 处理可能的用户取消操作或其他异常
        showErrorMessage(`选择操作遇到错误: ${error}`);
    }
}

