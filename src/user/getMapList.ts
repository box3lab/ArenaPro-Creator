import { Box3Post, escapeHtml } from "../util/request";

/**
 * 共享的物品属性，包含名称和图像URL。
 */
type SharedItemProperties = {
    name: string;
};

/**
 * 物品接口，扩展了共享的物品属性，添加了描述和ID。
 */
interface Item extends SharedItemProperties {
    describe: string;
    id: string;
}

/**
 * 数据项接口，扩展了共享的物品属性，添加了标题和描述。
 */
interface DataItem extends SharedItemProperties {
    id: string;
    title: string;
    description: string;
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
export default async function getBox3MapList(): Promise<DataItem[]> {

    /**
     * 发送请求并等待响应。
     */
    const response = await Box3Post(requestOptions);
    /**
     * 检查响应是否成功，如果不成功则返回错误消息。
     */
    if (!response || response.code !== 200) {
        console.log(`Failed to fetch content list. Response code: ${response?.code}`);
=======
export default async function getBox3MapList(): Promise<DataItem[] | Error> {
    try {
        /**
         * 发送请求并等待响应。
         */
        const response = await Box3Post(requestOptions);
        /**
         * 检查响应是否成功，如果不成功则返回错误消息。
         */
        if (!response || response.code !== 200) {
            console.log(`Failed to fetch content list. Response code: ${response?.code}`);
        }
        /**
         * 处理响应数据，映射物品到数据项格式，并转义HTML字符以防止XSS攻击。
         */
        const dataSource: DataItem[] = response.data.rows.map((item: Item) => ({
            title: `${escapeHtml(item.name)}`,
            description: `${escapeHtml(item.describe)}`,
            id: item.id.toString()
        }));
        return dataSource;
    } catch (error: any) {
        /**
         * 如果发生异常，返回异常对象。
         */
        console.log(error);
        return error;
>>>>>>> 8ecb741d04694674c9d88b0bb99ae8a728d3bce7
    }
    /**
     * 处理响应数据，映射物品到数据项格式，并转义HTML字符以防止XSS攻击。
     */
    const dataSource: DataItem[] = response.data.rows.map((item: Item) => ({
        title: `${escapeHtml(item.name)}`,
        description: `${escapeHtml(item.describe)}`,
        id: item.id.toString()
    }));
    return dataSource;

}