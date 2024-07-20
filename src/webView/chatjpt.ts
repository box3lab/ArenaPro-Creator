
import * as vscode from 'vscode';
import { vscodeExtensionContext } from '../util/request';
import path from 'path';
export class ChatjptViewModel implements vscode.WebviewViewProvider {
    public static readonly viewType = 'Chatjpt';

    private _view?: vscode.WebviewView;

    resolveWebviewView(webviewView: vscode.WebviewView) {
        this._view = webviewView;
        webviewView.webview.options = {
            enableScripts: true
        };
        webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);
    }

    revive(panel: vscode.WebviewView) {
        this._view = panel;
    }

    private _getHtmlForWebview(webview: vscode.Webview) {
        const pluginDirectory = vscodeExtensionContext.extensionPath;
        const stylePathOnDisk = path.join(pluginDirectory, 'chatjpt_webui');

        return `
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <script src="${webview.asWebviewUri(vscode.Uri.file(path.join(stylePathOnDisk, 'tw3.4.5.js')))}"></script>
    <style>
        body,html{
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
        /* 输入框描边渐变 */
        .border-box {
            border-top: 1px solid var(--vscode-panel-border);
            background-clip: padding-box, border-box;
            background-origin: padding-box, border-box;
            background-color: var(--vscode-sideBar-background);
        }
        .msg{
            color: white;
            font-size: 13px;
            font-weight: 300;
        }
        textarea::-webkit-input-placeholder {
            color: var(--vscode-input-foreground);
        }
    </style>
</head>

<body>
    <!-- 这里的bg-black是背景颜色，透明的话换成bg-transparent或者去掉bg-black -->
    <div class="h-dvh flex flex-col bg-black">
        
        <div class="relative flex h-full flex-col overflow-y-hidden">
            <div class="flex h-full w-full flex-col overflow-y-auto pb-12 pr-2 pl-2 first:pt-2" id="messageContainer" >

                  <!-- 用户消息 -->
                <div class="mb-2  w-full " >
                    <div class="overflow-hidden break-words p-2 rounded-lg msg" style="background-color: #ffffff0a;" >
                     <div class="size-7 order-first aspect-square shrink-0 p-1 rounded-full flex items-center gap-2 " style="width: 100%!important;margin-bottom: 8px;">
                        <img src="https://assets.box3.fun/avatar/img/x3Xat838noRKA6pxVIOo9N9j4HC01FsNCxg7ITmHo2o.png" style="border-radius: 10px;"> 
                        <p>冷鱼与热猫</p> 
                    </div>
                     <p style="word-break: keep-all;">
                     hi!
                     </p>
                    </div>
                   
                </div>

                <!-- AI消息 -->
                <div class="mb-2  w-full " >
                    <div class="overflow-hidden break-words p-2 rounded-lg msg" style="background-color: #ffffff0a;" >
                     <div class="size-7 order-first aspect-square shrink-0 p-1 rounded-full flex items-center gap-2 " style="width: 100%!important;margin-bottom: 8px;">
                        <img src="${webview.asWebviewUri(vscode.Uri.file(path.join(stylePathOnDisk, 'assets', 'img', 'jpt.svg')))}" >
                        <p>Chat吉PT</p>
                    </div>
                     <p style="word-break: keep-all;">
当玩家进入游戏时，可以通过 world.onPlayerJoin 监听器发送私信，例如：


world.onPlayerJoin(({ entity }) => {
  entity.player.directMessage('hi');
});

这段代码会在有新玩家加入时，向该玩家发送一条私信，内容为“你好，[玩家名字]”。


另外，如果玩家按下鼠标右键，可以通过 world.onPress 监听器发送广播，例如：


world.onPress(({ entity, button }) => {
  if (button == GameButtonType.ACTION1) {
    world.say('hi');
  }
});

这段代码会在玩家按下鼠标右键时，发送一条广播，内容为“[玩家名字]按下了鼠标右键！”。


请注意，以上代码中的 GameButtonType.ACTION1 代表鼠标右键，entity.player.name 代表玩家名字，world.say 代表发送广播，entity.player.directMessage 代表发送私信。
  </p>
                    </div>
                </div>



            </div>
            <div class="absolute bottom-0 left-0 right-0">
                <div class="border-box">
                    <div class="flex w-full pl-4 pr-4 items-center gap-2">
                        <textarea rows="1" type="text" placeholder="输入你的问题..." style=" max-height:300px; margin-top: 8px;margin-bottom: 8px;padding-left: 8px; padding-right: 8px;border-radius: 0.3rem;padding-top: 0.1rem;padding-bottom: 0.1rem;background-color:var(--vscode-input-background); color: var(--vscode-input-foreground);  outline: 0px solid -webkit-focus-ring-color;!important;"
                            class="resize-none grow appearance-none text-white outline-none "></textarea>
                        <button class="cursor-pointer rounded-full p-2 h-full size-10">
                           <svg t="1721465995786" class="icon" viewBox="0 0 1879 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5233" width="24" height="24"><path d="M1528.305202 490.543353l-415.815029-417.146821c-9.47052-9.47052-21.900578-14.649711-35.366474-14.649711-13.465896 0-26.043931 5.327168-35.662427 14.797688-18.053179 18.201156-19.828902 46.46474-4.143353 66.441618l338.275145 339.310983h-988.48555c-27.523699 0-50.016185 22.492486-50.016185 50.312139 0 27.671676 22.492486 50.312139 50.016185 50.312138h988.48555L1029.031214 927.371098c-10.358382 20.716763-7.250867 44.689017 8.434682 60.22659 9.322543 9.322543 21.900578 14.353757 35.514451 14.353757 14.945665 0 29.151445-6.067052 40.101734-16.869364l27.671676-27.671676 76.208093-76.35607 14.353757-14.057803 296.989595-298.025434c9.766474-9.914451 14.797688-23.380347 14.057804-38.178034v-2.071677c0.739884-14.797688-4.291329-28.411561-14.057804-38.178034m0 0z" fill="#bfbfbf" p-id="5234"></path></svg>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
    <script>
        // 获取textarea元素
        const textarea = document.querySelector('textarea');
        // 监听input事件以动态调整高度
        textarea.addEventListener('input', autoResize);
        // 监听resize事件以动态调整高度
        window.addEventListener('resize', autoResize);
        function autoResize() {
            // 设置textarea的高度为其scrollHeight，即其内容的高度
            textarea.style.height = 'auto';
            textarea.style.height = textarea.scrollHeight+'px';
        }
        // 立即执行一次autoResize函数，确保初始状态正确
        autoResize();
    </script>
</body>
</html>
`;
    }
}


// <!-- 用户消息 -->
// <div class="mb-2  w-full " >
//     <div class="overflow-hidden break-words p-2 rounded-lg msg" style="background-color: #ffffff0a;" >
//      <div class="size-7 order-first aspect-square shrink-0 p-1 rounded-full flex items-center gap-2 " style="width: 100%!important;margin-bottom: 8px;">
//         <img src="https://assets.box3.fun/avatar/img/x3Xat838noRKA6pxVIOo9N9j4HC01FsNCxg7ITmHo2o.png" style="border-radius: 10px;"> 
//         <p>冷鱼与热猫</p> 
//     </div>
//      <p style="word-break: keep-all;">
//      hi!
//      </p>
//     </div>
   
// </div>

// <!-- AI消息 -->
// <div class="mb-2  w-full " >
//     <div class="overflow-hidden break-words p-2 rounded-lg msg" style="background-color: #ffffff0a;" >
//      <div class="size-7 order-first aspect-square shrink-0 p-1 rounded-full flex items-center gap-2 " style="width: 100%!important;margin-bottom: 8px;">
//         <img src="${webview.asWebviewUri(vscode.Uri.file(path.join(stylePathOnDisk, 'assets', 'img', 'jpt.svg')))}" >
//         <p>Chat吉PT</p>
//     </div>
//      <p style="word-break: keep-all;">
// 当玩家进入游戏时，可以通过 world.onPlayerJoin 监听器发送私信，例如：


// world.onPlayerJoin(({ entity }) => {
// entity.player.directMessage('hi');
// });

// 这段代码会在有新玩家加入时，向该玩家发送一条私信，内容为“你好，[玩家名字]”。


// 另外，如果玩家按下鼠标右键，可以通过 world.onPress 监听器发送广播，例如：


// world.onPress(({ entity, button }) => {
// if (button == GameButtonType.ACTION1) {
// world.say('hi');
// }
// });

// 这段代码会在玩家按下鼠标右键时，发送一条广播，内容为“[玩家名字]按下了鼠标右键！”。


// 请注意，以上代码中的 GameButtonType.ACTION1 代表鼠标右键，entity.player.name 代表玩家名字，world.say 代表发送广播，entity.player.directMessage 代表发送私信。
// </p>
//     </div>
// </div>