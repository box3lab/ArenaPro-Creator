import { Box3Get } from "@ap/util/request";
import { showErrorMessage } from "@ap/util/vscode/message";




export async function getGroupProject(mapId: string,) {
    const requestOptions = {
        url: "engine/map-group-project?mapId=" + mapId + "&mode=edit",
    };
    /**
     * 发送请求并等待响应。
     */
    const response = await Box3Get(requestOptions, "地图工程数据组");
    /**
     * 检查响应是否成功，如果不成功则返回错误消息。
     */
    if (!response || response.code !== 200) {
        showErrorMessage(`获取地图数据失败: ${response.msg}`);
        return;
    }
    return response;
}