import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
    vscode.workspace.getConfiguration('json.schemas').update(
        './src/package-schema.json',
        {
            uri: context.asAbsolutePath('./src/package-schema.json'),
            fileMatch: ['package.json']
        },
        vscode.ConfigurationTarget.Workspace
    );
}

