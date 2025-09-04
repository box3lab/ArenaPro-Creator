import { PackageConfig } from "@ap/types/config";
import { getPackageJson } from "@ap/util/packageJson";
import { Box3Get, get, nGet, prodUrl } from "@ap/util/request";
import {
  showErrorMessage,
  showInformationMessage,
  showProgress,
} from "@ap/util/vscode/message";
import {
  buildGameAssetsDts,
  transformDao3Resources,
} from "./transformDao3Resources";
import { arenaErrorMsg } from "@ap/util/vscode/errorMsg";
import { getProductMapList } from "./getMapProductList";
import * as vscode from "vscode";
import {
  ConfigurationItem,
  ConfigurationKey,
} from "@ap/util/vscode/setInsConfig";
import { isFileExists, readFile } from "@ap/util/fs";
import path from "path";
import { tempPath } from "@ap/util/tempPath";
import { overrideAssetsConfirmMsg } from "@ap/util/vscode/message";

export async function getGroupProject(mapId: string) {
  const requestOptions = {
    url: "engine/map-group-project?mapId=" + mapId + "&mode=edit",
  };
  /**
   * 发送请求并等待响应。
   */
  const response = await Box3Get(requestOptions, "地图工程数据组");
  /**
   * 检查响应是否成功，如果不成功则返回错误消息。
   */
  if (!response || response.code !== 200) {
    showErrorMessage(`获取地图数据失败: ${response.msg}`);
    return;
  }
  return response;
}

function getSyncIntervalMinutes(): number {
  const v = vscode.workspace
    .getConfiguration(ConfigurationItem.NODEJS_TOOL)
    .get<number | string>(ConfigurationKey.GAME_ASSETS_SYNC);
  const n = typeof v === "string" ? parseInt(v, 10) : v;
  return Number.isFinite(n as number) ? (n as number) : 0;
}

let gameAssetsSyncTimer: NodeJS.Timer | undefined;

async function checkAndSyncOnce() {
  const mapConfig = await getPackageJson<PackageConfig["map"]>("map");
  if (mapConfig && mapConfig.id) {
    const mapId = mapConfig.id;
    const prop = await getDao3Resources(mapId, false);
    if (!prop) {
      return;
    }
    const dts = buildGameAssetsDts(prop, mapId);

    const basePath = tempPath;
    if (!basePath) {
      return;
    }
    const serverDts = path.join(basePath, "server", "types", "GameAssets.d.ts");

    const exists = await isFileExists(serverDts);
    if (!exists) {
      // 首次不存在，直接写入
      await transformDao3Resources(prop, mapId);
      return;
    }

    const current = await readFile(serverDts);
    if (current === dts) {
      // 无差异，不更新
      return;
    }

    setTimeout(async () => {
      // 有差异，询问是否覆盖
      const confirm = await overrideAssetsConfirmMsg();
      if (confirm) {
        await transformDao3Resources(prop, mapId);
      }
    }, 800);
  }
}

export function startGameAssetsAutoSync() {
  const minutes = getSyncIntervalMinutes();
  if (gameAssetsSyncTimer) {
    clearInterval(gameAssetsSyncTimer as NodeJS.Timeout);
    gameAssetsSyncTimer = undefined;
  }
  if (!minutes || minutes <= 0) {
    return; // 关闭自动同步
  }

  // 周期执行
  gameAssetsSyncTimer = setInterval(
    () => {
      checkAndSyncOnce();
    },
    minutes * 60 * 1000
  );
}

export const STATIC_URL = "https://static.dao3.fun/block/";

async function fetchAndTransformResource(
  response: Record<string, any>,
  assetType: "audioAssets" | "pictureAssets" | "uiTree",
  mapId: string,
  resourceName: string
) {
  try {
    const requestOptions = { url: `${STATIC_URL}${response.data[assetType]}` };
    const resourceResponse = await get<Record<string, any>>(
      requestOptions,
      resourceName
    );
    if (!resourceResponse) {
      showErrorMessage(`获取${resourceName}数据失败`);
      return null;
    }
    return resourceResponse;
  } catch (error) {
    console.error(`获取${resourceName}时发生错误:`, error);
    showErrorMessage(`获取${resourceName}数据失败`);
    return null;
  }
}

export async function getResourceAll() {
  const mapConfig = await getPackageJson<PackageConfig["map"]>("map");
  if (mapConfig && mapConfig.id) {
    return await getDao3Resources(mapConfig.id);
  }
  return "失败";
}

interface Item {
  modelName: any;
  name: string;
  size: number;
  previewImage: string;
}

export async function getDao3Resources(mapId: string, isWrite: boolean = true) {
  let offset = 0;
  let totalCount = 0;
  const modelAssets: Record<string, any> = {};
  await showProgress("获取地图所有模型文件", async (progress) => {
    do {
      const requestOptions = {
        url:
          prodUrl +
          `models/v2?modelType=2&creativeMode=1&mapId=${mapId}&limit=100&containerMode=edit&offset=${offset}`,
      };

      /**
       * 发送请求并等待响应。
       */
      const response = await nGet<Record<string, any>>(requestOptions);
      /**
       * 检查响应是否成功，如果不成功则返回错误消息。
       */
      if (!response || response.code !== 200) {
        showErrorMessage(`获取地图模型失败: ${response?.code}`);
        return;
      }

      for (const value of Object.values<Item>(response.data.rows)) {
        modelAssets[`mesh/${value.modelName}.vb`] = {};
      }

      totalCount = response.data.count;
      offset += totalCount >= 100 ? 100 : totalCount;
      progress.report({
        message: "进度：" + offset.toString() + "/" + totalCount.toString(),
        increment: ((totalCount >= 100 ? 100 : totalCount) / totalCount) * 100,
      });
    } while (offset < totalCount);
  });

  // 获取地图商城列表
  const productMapList = (await getProductMapList()) as Record<string, any>;

  const response = await getGroupProject(mapId);
  if (!response) {
    showErrorMessage(`获取地图数据失败`);
    return;
  }

  const [audioAsset, pictureAssets, uiTree] = await Promise.all([
    fetchAndTransformResource(response, "audioAssets", mapId, "地图音频"),
    fetchAndTransformResource(response, "pictureAssets", mapId, "地图图片"),
    fetchAndTransformResource(response, "uiTree", mapId, "地图UI"),
  ]);
  if (isWrite) {
    transformDao3Resources(
      {
        audioAsset,
        pictureAssets,
        modelAssets,
        uiTree,
        productMapList,
      },
      mapId
    );
  }
  return {
    audioAsset,
    pictureAssets,
    modelAssets,
    uiTree,
    productMapList,
  };
}
