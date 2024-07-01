import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
	console.log('Congratulations, your extension "chatjpt" is now active!');
	const disposable = vscode.commands.registerCommand('chatjpt.helloWorld', () => {
		vscode.window.showInformationMessage('Hello World from Chat吉PT!');

	});
	context.subscriptions.push(disposable);
	const disposable2 = vscode.commands.registerCommand('ftl-preview-enhanced.openPreviewToTheSide', () => {
		// // URL you want to open
		// const url = vscode.Uri.parse('http://example.com');

		// vscode.env.openExternal(url);

		// Create and show a new webview
		const panel = vscode.window.createWebviewPanel(
			'NODA', // Identifies the type of the webview. Used internally
			'NODA节点编辑器', // Title of the panel displayed to the user
			vscode.ViewColumn.Beside, // Editor column to show the new webview panel in.
			{ enableScripts: true } // Webview options. More on these later.
		);
		panel.webview.html = getWebviewContent();

		// 获取活动窗口的文本编辑器
		const activeEditor = vscode.window.activeTextEditor;
		if (!activeEditor) {
			vscode.window.showInformationMessage('No active text editor found.');
			return;
		}


		let codeToInsert = '';
		panel.webview.onDidReceiveMessage(
			message => {
				switch (message.type) {
					case 'nodaCodeIfr':
						codeToInsert = message.code;

						activeEditor.edit(editBuilder => {
							// 获取文档的总行数
							const lastLine = activeEditor.document.lineCount - 1;

							// 获取最后一行的长度，以便构造到行尾的Position
							const lastLineLength = activeEditor.document.lineAt(lastLine).range.end.character;

							// 构造一个范围，从文档开始到最后一行的末尾
							const rangeToDelete = new vscode.Range(
								new vscode.Position(0, 0),
								new vscode.Position(lastLine, lastLineLength)
							);
							// 定位插入位置，例如在当前光标处插入
							const currentPosition = activeEditor.selection.active;
							editBuilder.delete(rangeToDelete);

							// 执行插入操作
							editBuilder.insert(currentPosition, codeToInsert);
						}).then(() => {
							// 成功后可选的提示消息
							vscode.window.showInformationMessage('Text inserted successfully.');
						}, err => {
							// 错误处理
							vscode.window.showErrorMessage('Failed to insert text: ' + err.message);
						});

						return;
				}
			},
			undefined,
			context.subscriptions
		);




	});
	context.subscriptions.push(disposable2);


}


function getWebviewContent() {
	return `<iframe id="nodaiframe"
        name="nodaiframe"
        height="100%"
        width="100%"
        src="https://noda.box3lab.com/edit?box=vsc"
        scrolling="auto"
        frameborder="0"
        onload="changeFrameHeight()">
</iframe>
<script>
    function changeFrameHeight() {
        var nodaiframe = document.getElementById("nodaiframe");
        nodaiframe.height = document.documentElement.clientHeight;
    }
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
