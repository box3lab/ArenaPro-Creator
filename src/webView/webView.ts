import path from "path";
import { $context } from "@ap/extension";
import * as vscode from "vscode";
import fs from "fs";
import { openFileDocument } from "@ap/util/vscode/openAndWriteTextDocument";
export default function nodeGraphView() {
  const web = vscode.window.createWebviewPanel(
    "arenaPro",
    "文件依赖图",
    vscode.ViewColumn.Active,
    { enableScripts: true, retainContextWhenHidden: true },
  );
  web.iconPath = vscode.Uri.file(
    path.join($context.extensionPath, "image", "icon.png"),
  );
  web.webview.onDidReceiveMessage(async (message) => {
    if (message.type === "openFile") {
      openFileDocument(
        path.join(
          (message.isClient ? "/client/src/" : "/server/src/") +
            message.filePath,
        ),
      );
    }
  });
  const htmlPath = path.join(
    $context.extensionPath,
    "assets",
    "nodeGraph.html",
  );
  const htmlContent = fs.readFileSync(htmlPath, "utf-8");
  web.webview.html = `<!doctype html>
<html>
  <head>
    <meta charset="UTF-8" />
    <title>文件依赖图</title>
      <script src="${web.webview.asWebviewUri(
        vscode.Uri.file(
          path.join($context.extensionPath, "assets", "d3.v7.min.js"),
        ),
      )}"></script>
      <script src="${web.webview.asWebviewUri(
        vscode.Uri.file(
          path.join($context.extensionPath, "assets", "nodeGraph.js"),
        ),
      )}"></script>
      <script>
        const vscode = acquireVsCodeApi();
      </script>
${htmlContent}`;
}
