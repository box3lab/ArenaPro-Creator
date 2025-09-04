import { createDirAndWriteFile } from "@ap/util/fs";
import { tempPath } from "@ap/util/tempPath";
import { openResourcesMsg } from "@ap/util/vscode/message";
import { openFileDocument } from "@ap/util/vscode/openAndWriteTextDocument";
import path from "path";
import { collectUiTraversalData } from "@ap/util/mapFile/uiPathUtils";
import { generateUiIndex } from "@ap/user/map/generateUiIndex";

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
 * 共 ${Object.keys(resources!).length} 个资源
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

export function buildGameAssetsDts(
  prop: {
    audioAsset: Record<string, any> | null;
    pictureAssets: Record<string, any> | null;
    modelAssets: Record<string, any> | null;
    uiTree: Record<string, any> | null;
    productMapList: Record<string, any> | null;
  },
  mapId: string
): string {
  const config: Record<string, any> = {};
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
 * 共 ${Object.keys(prop.productMapList!).length} 个资源
 */
type GameProductAssets = `;
    if (prop.productMapList && Object.keys(prop.productMapList).length > 0) {
      for (const [_key, value] of Object.entries(prop.productMapList)) {
        productDts += `${(value as any).productId} | `;
      }
      productDts = productDts.substring(0, productDts.length - 2) + ";";
    } else {
      productDts += "never;";
    }
    configDts += productDts;
  }

  if (prop.uiTree) {
    const { screenNames, elementPaths } = collectUiTraversalData(prop.uiTree);

    let screenDts = `

/**
 * @description [ID:${mapId}]地图UI屏幕名称
 * 共 ${screenNames.length} 个资源
 */
type UiScreenName = `;
    if (screenNames.length > 0) {
      screenDts += screenNames.map((s) => `'${s}'`).join(" | ") + ";";
    } else {
      screenDts += "never;";
    }
    configDts += screenDts;

    let uiDts = `

/**
 * @description [ID:${mapId}]地图UI元素路径
 * 共 ${elementPaths.length} 个资源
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

  return configDts;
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
  const configDts = buildGameAssetsDts(prop, mapId);

  if (prop.uiTree) {
    // 生成 UI 索引类文件，便于通过属性访问 UI 节点
    await generateUiIndex(prop.uiTree, mapId);
  }

  createDirAndWriteFile(dtsServerFilePath, configDts);
  createDirAndWriteFile(dtsClientFilePath, configDts);

  if (await openResourcesMsg()) {
    openFileDocument("/server/types/GameAssets.d.ts");
  }
}
