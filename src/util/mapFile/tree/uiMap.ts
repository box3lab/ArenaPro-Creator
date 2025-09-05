import * as vscode from "vscode";
import { getBox3MapUiList } from "@ap/user/map/getMapUiList";
import { CommandId } from "@ap/command";
import path from "path";
import { $context } from "@ap/extension";
import { getPackageJson } from "@ap/util/packageJson";
import { PackageConfig } from "@ap/types/config";
import { showWarningMessage } from "@ap/util/vscode/message";

interface Node {
  [key: string]: string;
}
// 定义一个枚举类型 nodeImg，用于集中管理节点图像的文件名
const nodeImg_dark: Node = {
  screen: "uiScreen-dark.svg",
  input: "uiInput-dark.svg",
  image: "uiImage-dark.svg",
  scrollBox: "uiScrollBox-dark.svg",
  text: "uiText-dark.svg",
  box: "uiBox-dark.svg",
};

const nodeImg_light: Node = {
  screen: "uiScreen-light.svg",
  input: "uiInput-light.svg",
  image: "uiImage-light.svg",
  scrollBox: "uiScrollBox-light.svg",
  text: "uiText-light.svg",
  box: "uiBox-light.svg",
};

const uiNodeType: Node = {
  screen: "UiScreen",
  input: "UiInput",
  image: "UiImage",
  scrollBox: "UiScrollBox",
  text: "UiText",
  box: "UiBox",
};

// Keep the same sanitization logic as generateUiIndex.ts
function sanitizePropName(input: string): string {
  // 允许 Unicode 字母/数字、下划线、$；其他字符替换为下划线，并确保标识符首字符合法
  const trimmed = String(input ?? "").trim();
  let base = trimmed.replace(/[^\p{L}\p{N}_$]/gu, "_");
  if (!base) {
    base = "_";
  }
  // 不能以数字开头；若首字符不合法，则前置下划线
  if (!/^[\p{L}_$]/u.test(base)) {
    base = `_${base}`;
  }
  // 合并多余下划线
  base = base.replace(/_+/g, "_");
  return base;
}

/**
 * 表示 Visual Studio Code 中地图树视图的一个项目。
 * 继承 vscode.TreeItem 并添加特定于应用程序的属性，如 children。
 */
class MapTreeItem extends vscode.TreeItem {
  children?: MapTreeItem[];
  /**
   * 构造 MapTreeItem 的实例。
   */
  constructor(
    public readonly label: string,
    public readonly collapsibleState: vscode.TreeItemCollapsibleState,
    public readonly tooltip: string,
    public readonly type: string,
    public readonly description: string,
    public readonly parentId: string,
    public readonly id: string,
    public readonly iconPath: { light: vscode.Uri; dark: vscode.Uri }
  ) {
    super(label, collapsibleState);
  }
}

/**
 * 为 Visual Studio Code 中的地图树视图提供数据。
 * 实现 vscode.TreeDataProvider 接口以提供 getTreeItem、getChildren 和 refresh 功能。
 */
export default class UiMapTreeDataProvider
  implements vscode.TreeDataProvider<MapTreeItem>
{
  // 用于信号树数据已更改的 EventEmitter。
  private _onDidChangeTreeData: vscode.EventEmitter<MapTreeItem | undefined> =
    new vscode.EventEmitter<MapTreeItem | undefined>();

  // 当树数据发生变化时触发的事件。
  readonly onDidChangeTreeData: vscode.Event<MapTreeItem | undefined> =
    this._onDidChangeTreeData.event;

  // UI数据。
  uiData: Record<string, any> = {};

  /**
   * 获取给定元素的树项。
   * @param element 要获取树项的元素。
   * @returns 给定元素的树项。
   */
  getTreeItem(element: MapTreeItem): vscode.TreeItem {
    return element;
  }

  /**
   * 异步获取给定元素的子项。
   * 如果未指定元素，则获取树的根元素。
   * @param element 要获取其子项的元素。
   * @returns 一个 Promise，解析为表示子项的 MapTreeItem 数组。
   */
  async getChildren(element?: MapTreeItem | undefined): Promise<MapTreeItem[]> {
    if (!element) {
      const data = await getBox3MapUiList();
      if (data) {
        this.uiData = data;
        // 如果没有提供元素，则从地图列表构建树结构。
        const mapData = this.buildTree(data);

        return mapData;
      }
      return [];
    }
    // 返回指定元素的子项（如果存在）。
    return element.children || [];
  }

  /**
   * 从扁平的地图数据列表构造树结构。
   * @param data 表示地图数据的扩展快速选择项列表。
   * @returns 表示构造的树的根节点的 MapTreeItem 数组。
   */
  private buildTree(data: Record<string, any>): MapTreeItem[] {
    return data.ROOT_ID.childrenIds.map((item: string) => {
      const uiID = data[item];
      const treeItem = new MapTreeItem(
        uiID.name,
        uiID.childrenIds && uiID.childrenIds.length >= 1
          ? vscode.TreeItemCollapsibleState.Collapsed
          : vscode.TreeItemCollapsibleState.None,
        JSON.stringify(uiID.value.data),
        uiNodeType[uiID.value.type],
        "",
        uiID.parentId,
        uiID.id,
        {
          light: vscode.Uri.file(
            path.join(
              $context.extensionPath,
              "image",
              nodeImg_light[uiID.value.type]
            )
          ),
          dark: vscode.Uri.file(
            path.join(
              $context.extensionPath,
              "image",
              nodeImg_dark[uiID.value.type]
            )
          ),
        }
      );
      if (uiID.childrenIds && uiID.childrenIds.length >= 1) {
        treeItem.children = this.buildTree2(data, uiID.childrenIds);
      }
      return treeItem;
    });
  }

  /**
   * 从子地图数据列表构造树结构。
   * @param data 表示子地图数据的记录列表。
   * @returns 表示构造的树节点的 MapTreeItem 数组。
   */
  private buildTree2(
    data: Record<string, any>,
    data2: string[]
  ): MapTreeItem[] {
    return data2.map((item: string) => {
      const uiID = data[item];
      const treeItem = new MapTreeItem(
        uiID.name,
        uiID.childrenIds && uiID.childrenIds.length >= 1
          ? vscode.TreeItemCollapsibleState.Collapsed
          : vscode.TreeItemCollapsibleState.None,
        JSON.stringify(uiID.value.data.data),
        uiNodeType[uiID.value.data.type],
        "",
        uiID.parentId,
        uiID.id,
        {
          light: vscode.Uri.file(
            path.join(
              $context.extensionPath,
              "image",
              nodeImg_light[uiID.value.data.type]
            )
          ),
          dark: vscode.Uri.file(
            path.join(
              $context.extensionPath,
              "image",
              nodeImg_dark[uiID.value.data.type]
            )
          ),
        }
      );
      if (uiID.childrenIds && uiID.childrenIds.length >= 1) {
        treeItem.children = this.buildTree2(data, uiID.childrenIds);
      }
      return treeItem;
    });
  }

  /**
   * 生成UI路径的函数
   *
   * 此函数根据给定的UI树项和UI映射树数据提供者生成一个UI路径字符串
   * UI路径用于在UI自动化测试或脚本中定位特定的UI元素
   *
   * @param ui 当前的UI树项，包含UI元素的信息及其在树中的位置
   * @returns 返回生成的UI路径字符串，用于定位特定UI元素
   */
  async generateUiPath(ui: MapTreeItem): Promise<string> {
    // Build the path array from the current node up to its screen.
    let parent = this.uiData[ui.parentId];
    const pathParts = [this.uiData[ui.id]];
    if (parent) {
      pathParts.push(parent);
    }
    while (parent && parent.parentId !== "ROOT_ID") {
      parent = this.uiData[parent.parentId];
      pathParts.push(parent);
    }
    pathParts.reverse(); // Order from screen to the selected element.

    // Always use simplified format: find('屏幕名称').类型前缀_节点名字
    const screenName = pathParts.length > 0 ? pathParts[0].name : "";
    const rawNodeName = this.uiData[ui.id]?.name || ui.label || "";
    const currentNode = this.uiData[ui.id];
    const typeKey = currentNode?.value?.data?.type || currentNode?.value?.type;
    const typeName =
      typeKey && uiNodeType[typeKey] ? uiNodeType[typeKey] : "UiNode";
    const typePrefix =
      typeName.charAt(0).toLowerCase() + typeName.slice(1) + "_";

    // Read optional UI index name prefix from config and strip it from node name
    const arenaProFileConfig =
      await getPackageJson<PackageConfig["file"]>("file");
    const uiIndexNamePrefix: string =
      arenaProFileConfig?.typescript.client.uiIndexPrefix || "";
    // If a prefix is configured, ensure the node name contains it; otherwise warn and skip.
    if (
      uiIndexNamePrefix &&
      !String(rawNodeName).startsWith(uiIndexNamePrefix)
    ) {
      showWarningMessage(
        `当前已配置 uiIndexPrefix="${uiIndexNamePrefix}"，但节点名 "${rawNodeName}" 未包含该前缀，已取消插入。`
      );
      return "";
    }
    const strippedName = uiIndexNamePrefix
      ? String(rawNodeName).slice(uiIndexNamePrefix.length)
      : String(rawNodeName);

    // Align with generateUiIndex.ts: it does not generate getters for UiNode
    if (typeName === "UiNode") {
      showWarningMessage(
        `当前节点类型未映射为具体 UI 类型（UiNode），索引未生成，请为节点选择可识别的类型。`
      );
      return "";
    }

    // Sanitize node name to a valid identifier for property access (match generateUiIndex.ts)
    const nodeProp = sanitizePropName(String(strippedName));

    return `const ${typePrefix}${nodeProp} = find('${screenName}')?.${typePrefix}${nodeProp};`;
  }

  /**
   * 刷新树数据，导致树视图重新获取数据。
   */
  refresh(): void {
    this._onDidChangeTreeData.fire(undefined);
  }
}
