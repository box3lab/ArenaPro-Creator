import { Box3Post, escapeHtml } from "../../util/request";
import * as vscode from "vscode";
import { showErrorMessage, showInformationMessage } from "../../util/vscode/message";
import { auth } from "../../util/request";
import { updatePackageJson } from '../../util/packageJson';
import { arenaErrorMsg } from "../../util/vscode/errorMsg";
import { CommandId } from "../../command";
/**
 * 物品接口，扩展了共享的物品属性，添加了描述和ID。
 */
interface Item {
    name: string;
    describe: string;
    id: string;
    playHash: string;// 游玩端Hash
    editHash: string; // 编辑端Hash
}

// 扩展QuickPickItem接口以包含自定义的command字段
interface ExtendedQuickPickItem extends vscode.QuickPickItem {
    playHash: any;// 游玩端Hash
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
async function getBox3MapList(): Promise<ExtendedQuickPickItem[]> {
    /**
     * 发送请求并等待响应。
     */
    const response = await Box3Post(requestOptions);
    /**
     * 检查响应是否成功，如果不成功则返回错误消息。
     */
    if (!response || response.code !== 200) {
        showErrorMessage(`获取扩展地图失败: ${response?.msg}`);
        return [];
    }
    /**
     * 处理响应数据，映射物品到数据项格式，并转义HTML字符以防止XSS攻击。
     */
    const dataSource: ExtendedQuickPickItem[] = response.data.rows.map((item: Item) => ({
        label: `${escapeHtml(item.name)}`,
        description: item.id.toString(),
        editHash: item.editHash,
        playHash: item.playHash,
        detail: `${escapeHtml(item.describe)}`,
    }));
    return dataSource;

}

export default async function selectBox3Map() {
    if (!auth) {
        showErrorMessage(arenaErrorMsg.LOG_IN_TO_THE_SHINJIMA_ACCOUNT);
        vscode.commands.executeCommand(CommandId.userCenterTool_accountsLogin);

        return;
    }
    try {
        const dataSource = await getBox3MapList();
        if (!dataSource) {
            return;
        }
        if (!dataSource.length) {
            showErrorMessage(arenaErrorMsg.FAILED_TO_OBTAIN_THE_LIST);
            return;
        }
        const selectedOption = await vscode.window.showQuickPick(dataSource, {
            title: 'ArenaPro：链接你的扩展地图到本地项目',
            matchOnDescription: true,
            canPickMany: false,
        });

        if (selectedOption) {
            updatePackageJson('map', {
                id: selectedOption.description,
                editHash: selectedOption.editHash,
                playHash: selectedOption.playHash
            });
            showInformationMessage(`已链接到扩展地图: ${selectedOption.label}`);
        }

    } catch (error) {
        // 处理可能的用户取消操作或其他异常
        showErrorMessage(`选择操作遇到错误: ${error}`);
    }
}