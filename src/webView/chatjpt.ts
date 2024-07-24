
import * as vscode from 'vscode';
import { vscodeExtensionContext } from '../util/request';
import { userData } from '../util/request';
import { showErrorMessage, showInformationMessage } from "../util/vscode/message";
import { arenaErrorMsg } from "../util/vscode/errorMsg";
import { ConfigurationItem, ConfigurationKey } from "../util/vscode/setInsConfig";
import path from 'path';
import { insertTextAtSelection } from "../util/aiCodeInteraction/menus";

export let chatjptConfig: ChatjptViewModel | null;
export function setChatjptConfig(context: ChatjptViewModel) {
    chatjptConfig = context;
};


const FORMAT_DOCUMENT_COMMAND = "editor.action.formatDocument";
const DELAY_BEFORE_FORMAT_MS = 10;

export function userDataToChat() {
    const auth = vscode.workspace.getConfiguration(ConfigurationItem.USER_CENTER_TOOL).get(ConfigurationKey.ACCOUNT_TOKEN);
    const ua = vscode.workspace.getConfiguration(ConfigurationItem.USER_CENTER_TOOL).get(ConfigurationKey.USER_AGNET);
    if (auth && ua && userData && userData.data) {
        return {
            auth,
            ua,
            userData: userData.data
        };
    }
}
export class ChatjptViewModel implements vscode.WebviewViewProvider {
    public static readonly viewType = 'chatjpt';

    public view?: vscode.WebviewView;

    resolveWebviewView(webviewView: vscode.WebviewView) {
        this.view = webviewView;
        vscode.commands.executeCommand('setContext', 'ap.chatjpt.view.activated', true);
        webviewView.webview.options = {
            enableScripts: true
        };
        webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);
        webviewView.webview.onDidReceiveMessage(
            message => {
                if (message.type === 'errorChat') {
                    showErrorMessage(message.msg);
                }
                if (message.type === 'copy') {
                    vscode.env.clipboard.writeText(message.text);
                    showInformationMessage('代码复制成功');
                }
                if (message.type === 'insert') {
                    this.insertCode(message.text);
                }

                if (message.type === 'sendChat') {
                    const data = userDataToChat();
                    if (data) {
                        let text = '';
                        const editor = vscode.window.activeTextEditor;
                        if (editor) {
                            text = insertTextAtSelection(editor);
                        }
                        webviewView.webview.postMessage(
                            {
                                type: 'userDataToChat',
                                nickname: data.userData.nickname,
                                avatar: data.userData.avatar,
                                userId: data.userData.userId,
                                accountToken: data.auth,
                                userAgnet: data.ua,
                                text: text,
                            }
                        );
                    } else {
                        showErrorMessage(arenaErrorMsg.LOG_IN_TO_THE_SHINJIMA_ACCOUNT);
                    }
                }
            }
        );
    }

    revive(panel: vscode.WebviewView) {
        this.view = panel;
    }



    insertTextAtSelection(text: string, editor: vscode.TextEditor): void {
        const edit = new vscode.WorkspaceEdit();
        const selections = editor.selections;
        if (selections.length > 0) {
            for (const selection of selections) {
                const start = selection.start;
                const end = selection.end;
                edit.replace(editor.document.uri, new vscode.Range(start, end), text);
            }
        } else {
            edit.insert(editor.document.uri, editor.selection.active, text);
        }
        vscode.workspace.applyEdit(edit);
    }

    async formatDocumentAfterDelay(): Promise<void> {
        await new Promise((resolve) => setTimeout(resolve, DELAY_BEFORE_FORMAT_MS));
        await vscode.commands.executeCommand(FORMAT_DOCUMENT_COMMAND);
    }

    insertCode(text: string): void {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            showErrorMessage(arenaErrorMsg.THERE_IS_CURRENTLY_NO_ACTIVE_EDITOR);
            return;
        }
        this.insertTextAtSelection(text, editor);
        this.formatDocumentAfterDelay();
    }

    private _getHtmlForWebview(webview: vscode.Webview) {
        const pluginDirectory = vscodeExtensionContext.extensionPath;
        const stylePathOnDisk = path.join(pluginDirectory, 'chatjpt_webui', 'assets');

        return `
<!DOCTYPE html>
<html lang="zh-CH">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="${webview.asWebviewUri(vscode.Uri.file(path.join(stylePathOnDisk, 'css', 'default.min.css')))}">
    <script src="${webview.asWebviewUri(vscode.Uri.file(path.join(stylePathOnDisk, 'js', 'tw3.4.5.js')))}"></script>
    <script src="${webview.asWebviewUri(vscode.Uri.file(path.join(stylePathOnDisk, 'js', 'jquery-3.7.1.min.js')))}"></script>
    <script src="${webview.asWebviewUri(vscode.Uri.file(path.join(stylePathOnDisk, 'js', 'highlight.min.js')))}"></script>
    <script src="${webview.asWebviewUri(vscode.Uri.file(path.join(stylePathOnDisk, 'js', 'marked.min.js')))}"></script>
    <script src="${webview.asWebviewUri(vscode.Uri.file(path.join(stylePathOnDisk, 'js', 'chat.js')))}"></script>
    <style>
        body,
        html {
            overflow: hidden;
            margin: 0;
            padding: 0;
            height: 100%;
        }

        .bg-black {
            background-color: rgb(0 0 0 / 0%) !important;
        }

        ::-webkit-scrollbar {
            width: 10px;
            height: 10px;
        }

        ::-webkit-scrollbar-corner {
            background-color: var(--vscode-editor-background);
        }

        ::-webkit-scrollbar-thumb {
            background-color: var(--vscode-scrollbarSlider-background);
        }

        ::-webkit-scrollbar-thumb:hover {
            background-color: var(--vscode-scrollbarSlider-hoverBackground);
        }

        ::-webkit-scrollbar-thumb:active {
            background-color: var(--vscode-scrollbarSlider-activeBackground);
        }

        ::highlight(find-highlight) {
            background-color: var(--vscode-editor-findMatchHighlightBackground);
        }

        ::highlight(current-find-highlight) {
            background-color: var(--vscode-editor-findMatchBackground);
        }

        .border-box {
            border-top: 1px solid var(--vscode-panel-border);
            background-clip: padding-box, border-box;
            background-origin: padding-box, border-box;
            background-color: var(--vscode-sideBar-background);
        }
        .msg {
            color: white;
            font-size: 13px;
            font-weight: 300;
        }
        .chat-input-row ::placeholder {
            color: var(--vscode-input-foreground);
        }
        .chat-input-row:focus{
            outline-width: 1px;
            outline-style: solid;
            outline-offset: -1px;
            outline-color: var(--vscode-focusBorder);
            transition: none;
        }
        li,h1,h2,h3,h4,h5,h6,ol{
            color:var(--vscode-foreground);
        }
        p {
            color:var(--vscode-foreground);
            white-space: pre-line;
            overflow-wrap: break-word;
            word-break: break-word;
            line-break: anywhere;
        }
        .emoji {  
            font-size: 16px;  
            vertical-align: middle;  
            margin: 0 5px;  
        }  
        .instructions {  
            margin-top: 10px;  
            list-style-type: decimal;  
            padding-left: 20px;  
        }  
        @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }

        .rotate-icon {
            animation: spin 2s linear infinite;
        }
        .codeCard {
            transition: all 0.3s ease;
            border-radius: 5px;
            padding: 4px;
        }   

        .codeCard:hover {
            background-color: rgba(255,255,255,.12);
        }
        .hljs {
            background: #0404043d;
        }
        .labelChat{
            color: #0079e3;
            font-weight: 500;
            margin-bottom: 7px;
        }
    </style>
</head>

<body>
    <div class="h-dvh flex flex-col bg-black" >

        <div class="relative flex h-full flex-col overflow-y-hidden" >
            <div class="flex h-full w-full  flex-col overflow-y-auto pr-2 pl-2 first:pt-2" id="messageContainer" style="margin-bottom: 40px;">

                <div class="mb-2  w-full ">
                    <div class="overflow-hidden break-words p-2 rounded-lg msg" style="background-color: #6b6b6b0a;">
                        <div class="size-7 order-first aspect-square shrink-0 p-1 rounded-full flex items-center gap-2 "
                            style="width: 100%!important;margin-bottom: 8px;">
                            <img
                                src="${webview.asWebviewUri(vscode.Uri.file(path.join(stylePathOnDisk, 'img', 'jpt.svg')))}">
                            <p>Chat吉PT</p>
                        </div>
                        <p><span class="emoji">👋</span> 嗨！<span class="emoji">🤖</span>我是Chat吉PT，专注于TypeScript与神岛API的教学。  
                            <span class="emoji">🔍</span> 学习路上，我们同行不孤单，  
                            <span class="emoji">🌈</span> 互动实践，共探编程深邃奥秘。  
                            <span class="emoji">🤝</span> 携手挑战，乐享学习无限乐趣。  </p>
                        <p>🌟 快速开启学习之旅：  </p>
                        <ul class="instructions">  
                            <li><span class="emoji">💬</span> 直接提问：在下方输入你的问题，按下回车即可发送给我。</li>  
                            <li><span class="emoji">🖱️</span> 右键调用：在编辑器中点击鼠标右键，选择菜单内容。</li>  
                        </ul>  
                        <p><span class="emoji">💡</span> 愿你在TypeScript的学习征途中，步步高升，收获满满的知识与成就！  
                            <span class="emoji">🎓</span> 祝你学习旅程充满欢乐与成功！<span class="emoji">🎈</span></p>  

                    </div>
                </div>

            </div>
            <div class="absolute bottom-0 left-0 right-0">
                <div class="border-box">
                    <div class="flex w-full pl-4 pr-4  gap-2 " style="align-items: flex-end;">
                        <textarea  maxlength="5000" rows="1" id="chatjptChat" type="text" placeholder="输入你的问题..."
                            style=" max-height:300px; margin-top: 8px;margin-bottom: 8px;padding-left: 8px; padding-right: 8px;border-radius: 0.3rem;padding-top: 0.1rem;padding-bottom: 0.1rem;background-color:var(--vscode-input-background); color: var(--vscode-input-foreground); "
                            class="chat-input-row resize-none grow appearance-none text-white outline-none "></textarea>
                        <button onclick="sendChat()" class="cursor-pointer rounded-full h-full " style="margin-bottom: 8px;" id="sendButton">
                            <svg t="1721465995786" class="icon" viewBox="0 0 1879 1024" version="1.1"
                                xmlns="http://www.w3.org/2000/svg" p-id="5233" width="24" height="24">
                                <path
                                    d="M1528.305202 490.543353l-415.815029-417.146821c-9.47052-9.47052-21.900578-14.649711-35.366474-14.649711-13.465896 0-26.043931 5.327168-35.662427 14.797688-18.053179 18.201156-19.828902 46.46474-4.143353 66.441618l338.275145 339.310983h-988.48555c-27.523699 0-50.016185 22.492486-50.016185 50.312139 0 27.671676 22.492486 50.312139 50.016185 50.312138h988.48555L1029.031214 927.371098c-10.358382 20.716763-7.250867 44.689017 8.434682 60.22659 9.322543 9.322543 21.900578 14.353757 35.514451 14.353757 14.945665 0 29.151445-6.067052 40.101734-16.869364l27.671676-27.671676 76.208093-76.35607 14.353757-14.057803 296.989595-298.025434c9.766474-9.914451 14.797688-23.380347 14.057804-38.178034v-2.071677c0.739884-14.797688-4.291329-28.411561-14.057804-38.178034m0 0z"
                                    fill="#bfbfbf" p-id="5234"></path>
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
    <script>
        var inputBox = document.getElementById('chatjptChat');
        var sendButton = document.getElementById('sendButton');
        const vscode = acquireVsCodeApi();
        function sendChat() {
            vscode.postMessage({
                type: 'sendChat'
            })
        }
        document.addEventListener('keydown', function (event) {
            if (event.key === 'Enter') {
                    if (!event.shiftKey) {
                    event.preventDefault();
                       sendChat()
                    }
            }
        });
        window.addEventListener('message', (event) => {
            if(event.data.type =='userDataToChat'){
                chat(
                    event.data.accountToken,
                    event.data.userAgnet,
                    event.data.nickname,
                    event.data.avatar,
                    '${webview.asWebviewUri(vscode.Uri.file(path.join(stylePathOnDisk, 'img', 'jpt.svg')))}',
                    '',
                    0,
                    event.data.text
                );
            }
            if(event.data.type =='postFastChat'){
                chat(
                    event.data.accountToken,
                    event.data.userAgnet,
                    event.data.nickname,
                    event.data.avatar,
                    '${webview.asWebviewUri(vscode.Uri.file(path.join(stylePathOnDisk, 'img', 'jpt.svg')))}',
                    event.data.labelChat,
                    event.data.typeChat,
                    event.data.text
                );
            }
        });
        inputBox.addEventListener('input', autoResize);
        window.addEventListener('resize', autoResize);
        function autoResize() {
            inputBox.style.height = 'auto';
            inputBox.style.height = inputBox.scrollHeight + 'px';
        }
        autoResize();
    </script>
</body>

</html>`;
    }
}


