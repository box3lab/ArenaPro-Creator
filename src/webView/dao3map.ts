import * as vscode from "vscode";
import { getPackageJson } from "@ap/util/packageJson";
import { auth } from "@ap/util/request";
import { showErrorMessage } from "@ap/util/vscode/message";
import { arenaErrorMsg } from "@ap/util/vscode/errorMsg";
import { apiAndPCType, apiType } from "@ap/util/request";
import {
  ConfigurationItem,
  ConfigurationKey,
} from "@ap/util/vscode/setInsConfig";
import path from "path";
import { $context } from "@ap/extension";
import { PackageConfig } from "@ap/types/config";
import { getBox3MapList, mapList } from "@ap/user/map/getMapList";
export default async function box3MapView(editHash?: string, label?: string) {
  const isOpenBrowser = true;

  if (!auth) {
    showErrorMessage(arenaErrorMsg.LOG_IN_AND_CONFIGURE_MAP_EDITHASH_CORRECTLY);
    return;
  }

  const authEncoded = encodeHTML(auth);

  if (editHash) {
    openMap(editHash, authEncoded, isOpenBrowser, label);
    return;
  }

  try {
    const packageJson = await getPackageJson<PackageConfig>("map");
    if (!packageJson?.id) {
      showErrorMessage(arenaErrorMsg.LOG_IN_AND_CONFIGURE_MAP_EDITHASH_CORRECTLY);
      return;
    }

    const mapId = packageJson.id.toString();
    let map = mapList.find((item) => item.description === mapId);

    if (!map) {
      const freshMapList = await getBox3MapList();
      map = freshMapList.find((item) => item.description === mapId);
    }

    if (map) {
      openMap(map.editHash, authEncoded, isOpenBrowser);
    } else {
      showErrorMessage(arenaErrorMsg.LOG_IN_AND_CONFIGURE_MAP_EDITHASH_CORRECTLY);
    }
  } catch (error) {
    showErrorMessage(arenaErrorMsg.INITIALIZATION_FAILED_TRY_TO_REOPEN_THE_PLUG_IN);
  }
}

function openMap(
  editHash: string,
  authEncoded: string,
  isOpenBrowser: boolean,
  label?: string
) {
  if (isOpenBrowser) {
    openExternal(editHash, authEncoded);
  } else {
    createWebviewPanel(editHash, authEncoded, label);
  }
}

getPackageJson<PackageConfig>("map").catch((error) => {
  showErrorMessage(
    arenaErrorMsg.INITIALIZATION_FAILED_TRY_TO_REOPEN_THE_PLUG_IN
  );
});

function createWebviewPanel(
  editHash: string,
  authEncoded: string,
  label?: string
) {
  const web = vscode.window.createWebviewPanel(
    "arenaPro",
    label ?? "地图创作端",
    vscode.ViewColumn.Active,
    { enableScripts: true, retainContextWhenHidden: true }
  );
  web.webview.html = getWebviewContent(editHash, authEncoded);
  web.iconPath = vscode.Uri.file(
    path.join($context.extensionPath, "image", "arena.svg")
  );
}
function openExternal(editHash: string, authEncoded: string) {
  vscode.env.openExternal(
    vscode.Uri.parse(
      `${apiAndPCType[apiType].pc}edit/${editHash}?token=${authEncoded}`
    )
  );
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
<iframe id="box3iframe" name="box3iframe" height="100%" width="100%" src="${apiAndPCType[apiType].pc}edit/${editHash}?token=${auth}" scrolling="auto" frameborder="0" allow="geolocation; microphone; camera; clipboard-read; clipboard-write; pointerlock" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-pointer-lock allow-downloads"></iframe>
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
// 实际中应使用成熟的库函数，如DOMPurify等来处理
function encodeHTML(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
