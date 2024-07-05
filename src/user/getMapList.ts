import { Box3Post, escapeHtml } from "../util/request";
import * as vscode from "vscode";
import { showErrorMessage } from "../util/vscode/message";
import { auth } from "../util/request";
import { updatePackageJson } from '../util/packageJson';
/**
 * 物品接口，扩展了共享的物品属性，添加了描述和ID。
 */
interface Item {
    name: string;
    describe: string;
    id: string;
    editHash: string;
}

// 扩展QuickPickItem接口以包含自定义的command字段
interface ExtendedQuickPickItem extends vscode.QuickPickItem {
    editHash: string; // 编辑端Hash
}


/**
 * 请求选项配置，定义了获取内容列表的API请求参数。
 */
const requestOptions = {
    url: "ugc/creator/content/page",
    data: {
        title: "",
        type: 1,
        limit: 24,
        offset: 0,
        orderBy: 1,
        orderDesc: true
    }
};

/**
 * 异步获取扩展地图列表数组。
 * @returns 返回承诺，解析为数据项数组。
 */
<<<<<<< HEAD
async function getBox3MapList(): Promise<ExtendedQuickPickItem[]> {
=======
export default async function getBox3MapList(): Promise<DataItem[]> {

>>>>>>> b0e472a78b8151e5f96ae329ea7c3a982b94c6cb
    /**
     * 发送请求并等待响应。
     */
    const response = await Box3Post(requestOptions);
    /**
     * 检查响应是否成功，如果不成功则返回错误消息。
     */
    if (!response || response.code !== 200) {
<<<<<<< HEAD
        showErrorMessage(`获取扩展地图失败: ${response?.code}`);
=======
        console.log(`Failed to fetch content list. Response code: ${response?.code}`);
>>>>>>> b0e472a78b8151e5f96ae329ea7c3a982b94c6cb
    }
    /**
     * 处理响应数据，映射物品到数据项格式，并转义HTML字符以防止XSS攻击。
     */
    const dataSource: ExtendedQuickPickItem[] = response.data.rows.map((item: Item) => ({
        label: `${escapeHtml(item.name)}`,
        description: item.id.toString(),
        editHash: item.editHash,
        detail: `${escapeHtml(item.describe)}`,
    }));
    return dataSource;

}

export default async function selectBox3Map() {
    if (!auth) {
        showErrorMessage(`请先登录神岛账户，再尝试获取扩展地图`);
        return;
    }
    try {
        const dataSource = await getBox3MapList();
        const selectedOption = await vscode.window.showQuickPick(dataSource, {
            title: '请选择其中一个扩展地图',
            matchOnDescription: true,
            canPickMany: false,
        });

        if (selectedOption) {
            updatePackageJson('ArenaPro-Map', {
                mapId: selectedOption.description,
                editHash: selectedOption.editHash
            });
            vscode.window.showInformationMessage(`已链接扩展地图: ${selectedOption.label}， package.json 成功配置`);
        }
    } catch (error) {
        // 处理可能的用户取消操作或其他异常
        showErrorMessage(`选择操作遇到错误: ${error}`);
    }


}