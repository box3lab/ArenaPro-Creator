import * as vscode from "vscode";
import * as cp from "child_process";
import * as fs from 'fs';
import getBox3MapList from './user/getMapList';
export class SidebarProvider implements vscode.WebviewViewProvider {
    constructor(protected context: vscode.ExtensionContext) { }
    public resolveWebviewView(webviewView: vscode.WebviewView) {
        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [this.context.extensionUri],
        };

        webviewView.webview.html = `<!DOCTYPE html>
<html lang="zh">
<head>
	<meta charset="UTF-8" />
	<meta name="viewport" content="width=device-width, initial-scale=1.0" />
	<style>
		body {
			padding: 0 0px!important;
		}
	</style>
</head>
<body>
<iframe id="nodaiframe" name="nodaiframe" height="100%" width="100%" src="https://noda.box3lab.com/edit?box=vsc" scrolling="auto" frameborder="0"></iframe>
<script>
	function changeFrameHeightAndWidth() { 
		var nodaiframe = document.getElementById("nodaiframe"); 
		nodaiframe.height = document.documentElement.clientHeight;
		nodaiframe.width = document.documentElement.clientWidth;
	}
	changeFrameHeightAndWidth();
	window.onresize = function() {
		changeFrameHeightAndWidth(); 
	}
	const vscode = acquireVsCodeApi();
	window.addEventListener('message', ()=>{
		if (event.data.type == 'nodaCode') {
			vscode.postMessage({ "type": "nodaCodeIfr", "code": event.data.code }); 
		}
	}, false);
</script>
</body>
</html>`;

        let codeToInsert = "";
        webviewView.webview.onDidReceiveMessage((message) => {
            switch (message.type) {
                case "nodaCodeIfr":
                    codeToInsert = message.code;

                    // 获取活动窗口的文本编辑器
                    const activeEditor = vscode.window.activeTextEditor;
                    if (!activeEditor) {
                        vscode.window.showInformationMessage(
                            "No active text editor found."
                        );
                        return;
                    }
                    activeEditor
                        .edit((editBuilder) => {
                            // 获取文档的总行数
                            const lastLine = activeEditor.document.lineCount - 1;

                            // 获取最后一行的长度，以便构造到行尾的Position
                            const lastLineLength =
                                activeEditor.document.lineAt(lastLine).range.end.character;

                            // 构造一个范围，从文档开始到最后一行的末尾
                            const rangeToDelete = new vscode.Range(
                                new vscode.Position(0, 0),
                                new vscode.Position(lastLine, lastLineLength)
                            );
                            // 定位插入位置，例如在当前光标处插入
                            const currentPosition = new vscode.Position(0, 0);
                            editBuilder.delete(rangeToDelete);

                            // 执行插入操作
                            editBuilder.insert(currentPosition, codeToInsert);
                            setTimeout(() => {
                                vscode.commands.executeCommand("editor.action.formatDocument");
                            }, 10);
                        })
                        .then(
                            () => {
                                // 成功后可选的提示消息
                                vscode.window.showInformationMessage(
                                    "Text inserted successfully."
                                );
                            },
                            (err) => {
                                // 错误处理
                                vscode.window.showErrorMessage(
                                    "Failed to insert text: " + err.message
                                );
                            }
                        );
                    return;
            }
        });
    }
}


export function activate(context: vscode.ExtensionContext) {
    context.subscriptions.push(
        vscode.commands.registerCommand("chatjpt.helloWorld", async () => {

            getBox3MapList().then(
                async (res) => {
                    const itemsccc: vscode.QuickPickItem[] = res.map((item) => ({
                        label: item.title,
                        description: item.id.toString(),
                        detail: item.description,
                    }));
                    vscode.window.showInformationMessage(JSON.stringify(itemsccc));
                    const selectedOption = await vscode.window.showQuickPick(itemsccc, {
                        title: "请选择需要同步的扩展地图",
                        matchOnDescription: true,
                        canPickMany: false,
                    });
                    if (selectedOption) {
                        vscode.window.showInformationMessage(`你选择了: ${selectedOption.description}`);
                    } else {
                        vscode.window.showInformationMessage("未选择任何选项");
                    }
                }
            );

            // 获取工作区根路径
            const workspaceFolder = vscode.workspace.workspaceFolders[0].uri.fsPath;

            // 指定文件路径
            const filePath = `${workspaceFolder}/package.json`;
            try {
                // 读取文件内容
                const data = await new Promise<string>((resolve, reject) => {
                    fs.readFile(filePath, 'utf8', (err, data) => {
                        if (err) {
                            reject(err);
                        } else {
                            resolve(data);
                        }
                    });

                });

                console.log('File content:', data);
            } catch (error) {
                console.error('Failed to read file:', error);
                vscode.window.showErrorMessage('Failed to read a.json');
            }


            // 显示输入框并获取用户输入
            const userInput = await vscode.window.showInputBox({
                prompt: "请输入一些信息:", // 输入框的提示信息
                placeHolder: "这是一个示例占位符", // 输入框内的默认占位文本
            });

            if (userInput) {
                // 用户点击确定或输入了内容
                vscode.window.showInformationMessage(
                    `你输入的内容是: ${userInput}`
                );
                // 这里可以添加更多逻辑来处理用户输入
            } else {
                // 用户点击取消或者关闭了输入框
                vscode.window.showInformationMessage("你没有输入任何内容！");
            }


            // // 获取当前工作区的根目录
            // const workspaceFolder = vscode.workspace.workspaceFolders?.[0].uri.fsPath;

            // if (!workspaceFolder) {
            //     vscode.window.showErrorMessage('无法找到工作区根目录');
            //     return;
            // }

            // // 构建npm命令
            // const npmCommand = 'npm';
            // const args = ['install','box3arena'];

            // // 使用child_process.spawn异步执行npm命令
            // const process = cp.spawn(npmCommand, args, {
            //     cwd: workspaceFolder, // 指定工作目录为当前工作区根目录
            //     shell: true, // 在Windows上使用shell以正确处理路径中的空格
            //     stdio: 'inherit', // 将子进程的标准输入输出重定向到父进程，以便在VSCode终端中看到输出
            // });

            // process.on('error', (err) => {
            //     vscode.window.showErrorMessage(`执行npm命令时发生错误: ${err}`);
            // });

            // process.on('exit', (code) => {
            //     if (code === 0) {
            //         vscode.window.showInformationMessage('npm install 执行成功');
            //     } else {
            //         vscode.window.showErrorMessage('npm install 执行失败，退出码: ' + code);
            //     }
            // });
        })
    );

    // 	context.globalState.update(key, dataToSave);
    // 	context.workspaceState.update(key, dataToSave);
    // 	const myGlobalData = context.globalState.get<string>('myGlobalKey');
    // const myWorkspaceData = context.workspaceState.get<string>('myWorkspaceKey');
    console.log('Congratulations, your extension "chatjpt" is now active!');
    const statusBarItem = vscode.window.createStatusBarItem(
        vscode.StatusBarAlignment.Right,
        100
    ); // 右侧，优先级100
    statusBarItem.text = "海藻酸钠这里是岛用户管理功能啊，缺A"; // 使用VSCode内置图标，这里使用齿轮图标
    statusBarItem.tooltip = "Click me for more info"; // 鼠标悬停时显示的提示
    statusBarItem.color = "#00ff00"; // 自定义颜色

    statusBarItem.command = "extension.myCommand"; // 命令ID，需要在package.json中定义
    context.subscriptions.push(statusBarItem); // 记得在订阅中添加，以便在插件关闭时清理
    statusBarItem.show(); // 显示状态栏条目
    context.subscriptions.push(
        vscode.commands.registerCommand("extension.myCommand", async () => {
            // // 弹出选择框
            // const selectedOption = await vscode.window.showQuickPick(items, {
            //     title: "ohh",
            //     matchOnDescription: true,
            //     placeHolder: "请选择一个选项",
            //     canPickMany: false,
            // });

            // if (selectedOption) {
            //     vscode.window.showInformationMessage(`你选择了: ${selectedOption}`);
            // } else {
            //     vscode.window.showInformationMessage("未选择任何选项");
            // }
        })
    );

    const sidebarPanel = new SidebarProvider(context);
    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider("vs-sidebar-view", sidebarPanel, {
            webviewOptions: { retainContextWhenHidden: true },
        })
    );

    //   const disposable = vscode.commands.registerCommand(
    //     "chatjpt.helloWorld",
    //     () => {
    //       vscode.window.showInformationMessage("Hello World from Chat吉PT!");
    //     }
    //   );
    //   context.subscriptions.push(disposable);
    const disposable2 = vscode.commands.registerCommand(
        "ftl-preview-enhanced.openPreviewToTheSide",
        () => {
            // // URL you want to open
            // const url = vscode.Uri.parse('http://example.com');
            // vscode.env.openExternal(url);
            // // Create and show a new webview
            // const panel = vscode.window.createWebviewPanel(
            // 	'NODA', // Identifies the type of the webview. Used internally
            // 	'NODA节点编辑器', // Title of the panel displayed to the user
            // 	vscode.ViewColumn.Beside, // Editor column to show the new webview panel in.
            // 	{ enableScripts: true, retainContextWhenHidden: true } // Webview options. More on these later.
            // );
            // panel.webview.html = getWebviewContent();
            // // 获取活动窗口的文本编辑器
            // const activeEditor = vscode.window.activeTextEditor;
            // if (!activeEditor) {
            // 	vscode.window.showInformationMessage('No active text editor found.');
            // 	return;
            // }
            // let codeToInsert = '';
            // panel.webview.onDidReceiveMessage(
            // 	message => {
            // 		switch (message.type) {
            // 			case 'nodaCodeIfr':
            // 				codeToInsert = message.code;
            // 				activeEditor.edit(editBuilder => {
            // 					// 获取文档的总行数
            // 					const lastLine = activeEditor.document.lineCount - 1;
            // 					// 获取最后一行的长度，以便构造到行尾的Position
            // 					const lastLineLength = activeEditor.document.lineAt(lastLine).range.end.character;
            // 					// 构造一个范围，从文档开始到最后一行的末尾
            // 					const rangeToDelete = new vscode.Range(
            // 						new vscode.Position(0, 0),
            // 						new vscode.Position(lastLine, lastLineLength)
            // 					);
            // 					// 定位插入位置，例如在当前光标处插入
            // 					const currentPosition = activeEditor.selection.active;
            // 					editBuilder.delete(rangeToDelete);
            // 					// 执行插入操作
            // 					editBuilder.insert(currentPosition, codeToInsert);
            // 				}).then(() => {
            // 					// 成功后可选的提示消息
            // 					vscode.window.showInformationMessage('Text inserted successfully.');
            // 				}, err => {
            // 					// 错误处理
            // 					vscode.window.showErrorMessage('Failed to insert text: ' + err.message);
            // 				});
            // 				return;
            // 		}
            // 	},
            // 	undefined,
            // 	context.subscriptions
            // );
        }
    );
    context.subscriptions.push(disposable2);
}

function getWebviewContent() {
    return `<iframe id="nodaiframe"
        name="nodaiframe"
        height="100%"
        width="100%"
        src="https://noda.box3lab.com/edit?box=vsc"
        scrolling="auto"
        frameborder="0">
</iframe>
<script>
    function changeFrameHeight() {
        var nodaiframe = document.getElementById("nodaiframe");
        nodaiframe.height = document.documentElement.clientHeight;
    }
	changeFrameHeight()
    window.onresize = function() {
        changeFrameHeight();
    }
	const vscode = acquireVsCodeApi();
	 window.addEventListener('message', receiveMessage, false);
    function receiveMessage(event) {
        if (event.data.type == 'nodaCode') {
			vscode.postMessage({ "type": "nodaCodeIfr", "code": event.data.code });
        } 
    }
	
</script>
`;
}
export function deactivate() { }
