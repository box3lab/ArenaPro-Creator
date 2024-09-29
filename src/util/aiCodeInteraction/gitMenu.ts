import * as vscode from "vscode";
import { showErrorMessage, showInformationMessage } from "../vscode/message";
import { chatjptConfig, userDataToChat } from "@ap/webView/chatjpt";
import { getDiff } from "../aiCodeInteraction/getGit";
import { arenaErrorMsg } from "../vscode/errorMsg";
import { sleep, chatjptViewSleepMs } from "../data";
import { CommandId } from "@ap/command";

const STATUS_BAR_TOOLTIP = "Chat吉PT：Git管理";

// 扩展QuickPickItem接口以包含自定义的type字段
interface ExtendedQuickPickItem extends vscode.QuickPickItem {
    type: number;
    git: string;
    args: string[];
}

// 工具条项目定义分离出来，便于管理和可能的扩展
export const Items: ExtendedQuickPickItem[] = [
    {
        label: "生成Git提交说明",
        type: 300,
        args: ['HEAD', '--no-prefix', '--minimal', '--unified=0', '--ignore-blank-lines'],
        git: 'diff'
    },
    {
        label: "生成更新日志",
        type: 301,
        args: ['HEAD', '--no-prefix', '--minimal', '--unified=0', '--ignore-blank-lines'],
        git: 'diff'
    },
    {
        label: "生成文件变动简述",
        type: 302,
        args: ['HEAD', '--name-only'],
        git: 'diff'
    },
];



/**
 * 异步显示快速选择框，并根据选择的操作发送消息到webview。
 */
export const showGitBar = async () => {
    try {
        // 显示快速选择框，允许用户选择一项操作。
        const selectedOption = await vscode.window.showQuickPick(Items, {
            title: STATUS_BAR_TOOLTIP,
            matchOnDescription: true,
            canPickMany: false,
        });

        // 如果用户做出了选择。
        if (selectedOption) {
            // 如果webview视图存在，则显示视图并发送用户选择的消息。
            switch (selectedOption.git) {
                case 'diff':
                    postFastChat(await getDiff(selectedOption.args), selectedOption);
                    break;
                default:
                    break;
            }
        }
    } catch (error) {
        // 如果在选择过程中发生错误，显示错误消息。
        showErrorMessage(`选择操作遇到错误: ${error}`);
    }
};

async function postFastChat(gitText: string | void, selectedOption: ExtendedQuickPickItem) {
    if (!gitText) {
        showInformationMessage('当前没有Git信息可用');
        return;
    }
    const data = userDataToChat();
    if (data) {
        vscode.commands.executeCommand(CommandId.chatjpt_workbench);
        await sleep(chatjptViewSleepMs);
        if (chatjptConfig && chatjptConfig.view) {
            chatjptConfig.view.webview.postMessage(
                {
                    type: 'postFastChat',
                    labelChat: selectedOption.label,
                    typeChat: selectedOption.type,
                    text: gitText,
                    nickname: data.userData.data?.nickname,
                    avatar: data.userData.data?.avatar,
                    userId: data.userData.data?.userId,
                    accountToken: data.auth,
                    userAgnet: data.ua,
                }
            );

        } else {
            showInformationMessage('请先手动激活Chat吉PT对话界面，再使用本功能。');
        }
    } else {
        showErrorMessage(arenaErrorMsg.LOG_IN_TO_THE_SHINJIMA_ACCOUNT);
    }
}