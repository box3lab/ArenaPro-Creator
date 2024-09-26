import * as vscode from "vscode";
import { getPackageJson } from '@ap/util/packageJson';
import { auth } from "@ap/util/request";
import { showErrorMessage } from "@ap/util/vscode/message";
import { arenaErrorMsg } from "@ap/util/vscode/errorMsg";
import { apiAndPCType, apiType } from "@ap/util/request";
import { ConfigurationItem, ConfigurationKey } from "@ap/util/vscode/setInsConfig";
import path from "path";
import { $context } from "@ap/extension";
import { PackageConfig } from "@ap/types/config";
export default function box3MapView(editHash?: string, label?: string) {
    const isOpenBrowser = vscode.workspace.getConfiguration(ConfigurationItem.USER_CENTER_TOOL).get(ConfigurationKey.OPEN_MAP) as Boolean;
    if (editHash) {
        if (auth) {
            const authEncoded = encodeHTML(auth);
            if (isOpenBrowser) {
                openExternal(editHash, authEncoded);
                return;
            }
            createWebviewPanel(editHash, authEncoded, label);
            return;
        } else {
            showErrorMessage(arenaErrorMsg.LOG_IN_AND_CONFIGURE_MAP_EDITHASH_CORRECTLY);
            return;
        }
    }
    getPackageJson<PackageConfig>('map')
        .then((packageJson) => {
            if (packageJson?.editHash && auth && packageJson?.editHash.length > 0) {
                const editHash = encodeHTML(packageJson.editHash);
                const authEncoded = encodeHTML(auth);
                if (isOpenBrowser) {
                    openExternal(editHash, authEncoded);
                    return;
                }
                createWebviewPanel(editHash, authEncoded);

            } else {
                showErrorMessage(arenaErrorMsg.LOG_IN_AND_CONFIGURE_MAP_EDITHASH_CORRECTLY);

            }
        })
        .catch(error => {
            showErrorMessage(arenaErrorMsg.INITIALIZATION_FAILED_TRY_TO_REOPEN_THE_PLUG_IN);
        });
}

function createWebviewPanel(editHash: string, authEncoded: string, label?: string) {
    const web = vscode.window.createWebviewPanel(
        'arenaPro',
        label ?? '地图创作端',
        vscode.ViewColumn.Active,
        { enableScripts: true, retainContextWhenHidden: true }
    );
    web.webview.html = getWebviewContent(editHash, authEncoded);
    web.iconPath = vscode.Uri.file(path.join($context.extensionPath, 'image', 'arena.svg'));
}
function openExternal(editHash: string, authEncoded: string) {
    vscode.env.openExternal(vscode.Uri.parse(`${apiAndPCType[apiType].pc}edit/${editHash}?token=${authEncoded}`));
}
function getWebviewContent(editHash: string, auth: string) {
    return `
<!DOCTYPE html>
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
<iframe id="box3iframe" name="box3iframe" height="100%" width="100%" src="${apiAndPCType[apiType].pc}edit/${editHash}?token=${auth}" scrolling="auto" frameborder="0" allow="geolocation; mircophone; camera; clipboard-read; clipboard-write"></iframe>
<script>
    var box3iframe = document.getElementById("box3iframe"); 
    function changeFrameHeightAndWidth() { 
        box3iframe.height = document.documentElement.clientHeight;
        box3iframe.width = document.documentElement.clientWidth;
    }
    changeFrameHeightAndWidth();
    window.onresize = function() {
        changeFrameHeightAndWidth(); 
    }
</script>
</body>
</html>`;
}

// 假设的encodeHTML函数，用于编码HTML字符
// 实际中应使用成熟的库函数，如DOMPurify等来处理
function encodeHTML(str: string): string {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}