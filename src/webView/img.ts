import path from "path";
import { $context } from "../extension";
import * as vscode from "vscode";

export default function openInternetImage(imageUrl: string) {
    const panel = vscode.window.createWebviewPanel(
        'arenaPro',
        'Arena图片资源',
        vscode.ViewColumn.Beside,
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
            img { display: block; margin: auto; max-width: 100%; height: auto; }
        </style>
    </head>
    <body>
        <img src="${imageUrl}">
    </body>
    </html>
`;
}