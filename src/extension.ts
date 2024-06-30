import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
	console.log('Congratulations, your extension "chatjpt" is now active!');
	const disposable = vscode.commands.registerCommand('chatjpt.helloWorld', () => {
		vscode.window.showInformationMessage('Hello World from Chat吉PT!');
	});
	context.subscriptions.push(disposable);
}

export function deactivate() {}
