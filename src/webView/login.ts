import path from "path";
import * as vscode from "vscode";
import fs from "fs";
import { $context } from "@ap/extension";
import { login, loginWithToken } from "@ap/user/accountsLogin";

export function showLoginView() {
  const column = vscode.window.activeTextEditor
    ? vscode.window.activeTextEditor.viewColumn
    : undefined;

  const panel = vscode.window.createWebviewPanel(
    "arenaLogin", // Identifies the type of the webview. Used internally
    "ArenaPro授权许可", // Title of the panel displayed to the user
    column || vscode.ViewColumn.One, // Editor column to show the new webview panel in.
    {
      // Enable javascript in the webview
      enableScripts: true,

      // And restrict the webview to only loading content from our extension's `assets` directory.
      localResourceRoots: [
        vscode.Uri.joinPath($context.extensionUri, "assets"),
      ],
    },
  );

  panel.iconPath = vscode.Uri.joinPath(
    $context.extensionUri,
    "image",
    "icon.png",
  );

  const htmlPathOnDisk = vscode.Uri.joinPath(
    $context.extensionUri,
    "assets",
    "login",
    "login.html",
  );
  const cssPathOnDisk = vscode.Uri.joinPath(
    $context.extensionUri,
    "assets",
    "login",
    "login.css",
  );
  const jsPathOnDisk = vscode.Uri.joinPath(
    $context.extensionUri,
    "assets",
    "login",
    "login.js",
  );

  const cssUri = panel.webview.asWebviewUri(cssPathOnDisk);
  const jsUri = panel.webview.asWebviewUri(jsPathOnDisk);

  let htmlContent = fs.readFileSync(htmlPathOnDisk.fsPath, "utf8");

  htmlContent = htmlContent.replace(
    '<link rel="stylesheet" href="login.css">',
    `<link rel="stylesheet" href="${cssUri}">`,
  );
  htmlContent = htmlContent.replace(
    '<script src="login.js"></script>',
    `<script src="${jsUri}"></script>`,
  );

  panel.webview.html = htmlContent;

  panel.webview.onDidReceiveMessage(
    async (message) => {
      switch (message.command) {
        case "read-clipboard":
          const content = await vscode.env.clipboard.readText();
          panel.webview.postMessage({
            command: "clipboard-content",
            type: message.type,
            content: content,
          });
          return;
        case "open-external-url":
          vscode.env.openExternal(vscode.Uri.parse(message.url));
          return;
        case "login-confirmed":
          panel.dispose();
          return;
        case "one-click-login":
          await login();
          panel.dispose();
          return;
        case "token-login":
          await loginWithToken(message.token, message.ua);
          panel.dispose();
          return;
        case "show-error":
          vscode.window.showErrorMessage(message.message);
          return;
      }
    },
    undefined,
    $context.subscriptions,
  );
}
