import * as vscode from 'vscode';
import { Box3Post } from '../../util/request';
import { showErrorMessage, showInformationMessage } from "../../util/vscode/message";
import { PackageConfig } from '../../types/config';
import { updatePackageJson, getPackageJson } from '../../util/packageJson';
export interface ExtendedQuickPickItem extends vscode.QuickPickItem {
}


export async function setBox3MapPhoto(data: Record<string, any>): Promise<undefined> {
    getPackageJson<PackageConfig>('map')
        .then(async (packageJson) => {
            if (packageJson) {
                const mapId = packageJson.id;
                if (mapId) {
                    const requestOptions = {
                        url: "engine/photo",
                        data: {
                            "mapId": mapId,
                            "photos": [
                                {
                                    "hash": data.hash,
                                    "name": data.name,
                                    "previewImage": data.data,
                                    "size": data.size
                                }
                            ]
                        }
                    };
                    /**
                     * 发送请求并等待响应。
                     */
                    const response = await Box3Post(requestOptions);
                    console.log(response,requestOptions);
                    /**
                     * 检查响应是否成功，如果不成功则返回错误消息。
                     */
                    if (!response || response.code !== 200) {
                        showErrorMessage(`同步图片到资源失败: ${response.msg}`);
                    }
                }
            }
        });

}
