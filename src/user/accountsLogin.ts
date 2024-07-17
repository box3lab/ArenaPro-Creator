import { Box3Get, setUserAuth, setUserData, auth } from "../util/request";
import * as vscode from "vscode";
import { userCenterTool, STATUS_BAR_COLOR, STATUS_SUCCESS_COLOR, userCenterToolItems } from "../user/userCenterTool";
import { showErrorMessage, showInformationMessage } from "../util/vscode/message";
/**
 * 请求选项配置，定义了获取内容列表的API请求参数。
 */
const requestOptions = {
    url: "auth/user",
};

/**
 * 异步获取用户数据。
 * @returns 返回承诺，解析为数据项数组。
 */
export async function login(isShowInput: boolean = true) {
    try {
        if (isShowInput) {
            if (!await inputAuth()) {
                return;
            }
        }
        /**
         * 发送请求并等待响应。
         */
        const response = await Box3Get(requestOptions);
        /**
         * 检查响应是否成功，如果不成功则返回错误消息。
         */
        if (!response || response.code !== 200) {
            const errorMsg = isShowInput ? `神岛账号登录失败：${response?.msg}` : `神岛账号Token已失效，请尝试重新登录`;
            showErrorMessage(errorMsg);
            return;
        }
        setUserData(response);
        if (isShowInput) {
            showInformationMessage(`神岛账号登录成功：${response.data.nickname}(${response.data.userId})`);
        }
        updateUIWithResponse(response);
        return true;
    } catch (error) {
        showErrorMessage(error);
    }
}

/**
 * 退出登录，删除本地用户信息。
 */
export async function logout() {
    try {
        setUserData();
        updateUIWithResponse();
    } catch (error) {
        showErrorMessage(error);
    }
}

/**
 * 根据响应数据更新用户中心的UI展示。
 * @param response 可选参数，包含用户信息的响应对象。
 */
function updateUIWithResponse(response?: Record<string, any>): void {
    if (response) {
        // 如果response存在，则设置用户中心工具的颜色为成功状态的颜色，并更新标签为用户的昵称和用户ID。
        userCenterTool.color = STATUS_SUCCESS_COLOR;
        userCenterToolItems[0].label = `$(accounts-view-bar-icon) 账号：${response.data.nickname}(${response.data.userId})`;
        userCenterToolItems[0].description = ``;
        userCenterToolItems[0].command = ``;
    } else {
        // 如果response不存在，则设置用户中心工具的颜色为默认状态的颜色，并更新标签为授权提示信息。
        userCenterTool.color = STATUS_BAR_COLOR;
        userCenterToolItems[0].label = `$(accounts-view-bar-icon) 登录神岛账号`;
        userCenterToolItems[0].description = `输入账号Token，以便后续自动操作`;
        userCenterToolItems[0].command = `ap.userCenterTool.accountsLogin`;
    }
}

async function inputAuth(): Promise<boolean> {

    const userInput = await vscode.window.showInputBox({
        prompt: "输入账号Token，获取您的账号信息。【登陆显示 FORBIDDEN ，代表用户代理(UserAgent)不匹配】",
        placeHolder: "eyJ0eXAiO...",
        ignoreFocusOut: true
    });

    // 对用户输入进行验证，确保输入内容的安全性
    if (userInput) {
        setUserAuth(userInput);
        return true;
    }
    return false;
}

