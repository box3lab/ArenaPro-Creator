import { createDirAndWriteFile } from "@ap/util/fs";
import { tempPath } from "@ap/util/tempPath";
import {
  openResourcesMsg,
  showInformationMessage,
} from "@ap/util/vscode/message";
import { openFileDocument } from "@ap/util/vscode/openAndWriteTextDocument";
import path from "path";

function formatTime() {
  return new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "full",
    timeStyle: "long",
  }).format(new Date());
}

function processResources(
  resources: Record<string, any> | null,
  config: Record<string, any>,
  dtsString: string,
  resourceType: string,
  resourceTypeEn: string,
  mapId: string
): string {
  let result = `${dtsString}

/**
 * @description [ID:${mapId}]地图${resourceType}资源
 * @date ${formatTime()}
 */
type Game${resourceTypeEn}Assets = `;

  if (resources && Object.keys(resources).length > 0) {
    for (const key of Object.keys(resources)) {
      result += `'${key.replace(/'/g, "\\'")}' | `;
    }
    result = result.substring(0, result.length - 2) + ";";
  } else {
    result += "never;";
  }

  return result;
}

function generateUiPaths(
  uiData: Record<string, any>,
  nodeId: string,
  currentPath: string,
  paths: Set<string>
) {
  const node = uiData[nodeId];
  if (!node) {
    return;
  }
  const newPath = currentPath ? `${currentPath}/${node.name}` : node.name;
  paths.add(newPath);

  if (node.childrenIds) {
    for (const childId of node.childrenIds) {
      generateUiPaths(uiData, childId, newPath, paths);
    }
  }
}

export async function transformDao3Resources(
  prop: {
    audioAsset: Record<string, any> | null;
    pictureAssets: Record<string, any> | null;
    modelAssets: Record<string, any> | null;
    uiTree: Record<string, any> | null;
    productMapList: Record<string, any> | null;
  },
  mapId: string
) {
  const config: Record<string, any> = {};
  const pathG = tempPath;

  if (!pathG) {
    return;
  }

  const dtsServerFilePath = path.join(
    pathG,
    "server",
    "types",
    "GameAssets.d.ts"
  );
  const dtsClientFilePath = path.join(
    pathG,
    "client",
    "types",
    "GameAssets.d.ts"
  );
  let configDts =
    "// 快捷键Alt+Y 或 右上角同步地图资源按钮，可以重新同步地图资源";

  configDts = processResources(
    prop.audioAsset,
    config,
    configDts,
    "音频",
    "Audio",
    mapId
  );
  configDts = processResources(
    prop.pictureAssets,
    config,
    configDts,
    "图片",
    "Picture",
    mapId
  );
  configDts = processResources(
    prop.modelAssets,
    config,
    configDts,
    "模型",
    "Model",
    mapId
  );

  if (prop.productMapList) {
    let productDts = `

/**
 * @description [ID:${mapId}]地图商城资源
 * @date ${formatTime()}
 */
type GameProductAssets = `;
    if (prop.productMapList && Object.keys(prop.productMapList).length > 0) {
      for (const [key, value] of Object.entries(prop.productMapList)) {
        productDts += `${value.productId} | `;
      }
      productDts = productDts.substring(0, productDts.length - 2) + ";";
    } else {
      productDts += "never;";
    }
    configDts += productDts;
  }
  if (prop.uiTree) {
    const allPaths = new Set<string>();
    const screenNames: string[] = [];
    const root = Object.values(prop.uiTree).find((v: any) => v.parentId === "");
    if (root) {
      for (const childId of root.childrenIds) {
        const screenNode = prop.uiTree[childId];
        if (screenNode) {
          screenNames.push(screenNode.name);
        }
        generateUiPaths(prop.uiTree, childId, "", allPaths);
      }
    }

    let screenDts = `

/**
 * @description [ID:${mapId}]地图UI屏幕名称
 * @date ${formatTime()}
 */
type UiScreenName = `;
    if (screenNames.length > 0) {
      screenDts += screenNames.map((s) => `'${s}'`).join(" | ") + ";";
    } else {
      screenDts += "never;";
    }
    configDts += screenDts;

    const elementPaths = Array.from(allPaths).filter((p) => p.includes("/"));

    let uiDts = `

/**
 * @description [ID:${mapId}]地图UI元素路径
 * @date ${formatTime()}
 */
type UiNodePath = `;
    if (elementPaths.length > 0) {
      const sortedPaths = elementPaths.sort();
      uiDts += sortedPaths.map((p) => `'${p}'`).join(" | ") + ";";
    } else {
      uiDts += "never;";
    }
    configDts += uiDts;
  }

  createDirAndWriteFile(dtsServerFilePath, configDts);
  createDirAndWriteFile(dtsClientFilePath, configDts);

  if (await openResourcesMsg()) {
    openFileDocument("/server/types/GameAssets.d.ts");
  }
}
