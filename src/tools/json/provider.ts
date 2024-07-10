import * as vscode from 'vscode';

/**
 * @deprecated 请使用Github Gist代替
 */
export function activate(context: vscode.ExtensionContext) {
    vscode.workspace.getConfiguration('json.schemas').update(
        './src/package-schema.json',
        {
            uri: context.asAbsolutePath('./src/package-schema.json'),
            fileMatch: ['dao3.config.json']
        },
        vscode.ConfigurationTarget.Workspace
    );
}

