import path from "path";
import { $context } from "@ap/extension";
import * as vscode from "vscode";

export default function openInternetImage(name: string, imageUrl: string) {
    const panel = vscode.window.createWebviewPanel(
        'arenaPro',
        name,
        vscode.ViewColumn.Two,
        {
            enableScripts: false,
            retainContextWhenHidden: false
        }
    );
    panel.webview.html = getWebviewContent(imageUrl);
    panel.iconPath = vscode.Uri.file(path.join($context.extensionPath, 'image', 'arena.svg'));
}


function getWebviewContent(imageUrl: string): string {
    return `
    <!DOCTYPE html>
    <html lang="zh">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
            body { margin: 0; padding: 0; }
        </style>
    </head>
    <body>
    <img style=" position: absolute; top: 0px; right: 0px; bottom: 0px; left: 0px; max-height: 100%; max-width: 100%; margin: auto;" src="${imageUrl}">
    </body>
    </html>
`;
}