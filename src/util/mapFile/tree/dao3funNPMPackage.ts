import * as vscode from "vscode";
import { CommandId } from "@ap/command";
import { ExtendedQuickPickItem, getNPMPackageModelList } from "@ap/user/map/getNPMPackageList";
import path from "path";
import { $context } from "@ap/extension";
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
        public readonly description: string,
        public readonly tooltip: vscode.MarkdownString,
        public readonly collapsibleState: vscode.TreeItemCollapsibleState,
        public readonly view: string,
        public readonly iconPath: { light: vscode.Uri; dark: vscode.Uri; },
        public readonly command?: vscode.Command
    ) {
        super(label, collapsibleState);
    }
}

/**
 * 为 Visual Studio Code 中的地图树视图提供数据。
 * 实现 vscode.TreeDataProvider 接口以提供 getTreeItem、getChildren 和 refresh 功能。
 */
export default class Dao3funNPMPackageTreeDataProvider implements vscode.TreeDataProvider<MapTreeItem> {
    // 用于信号树数据已更改的 EventEmitter。
    private _onDidChangeTreeData: vscode.EventEmitter<MapTreeItem | undefined> = new vscode.EventEmitter<MapTreeItem | undefined>();

    // 当树数据发生变化时触发的事件。
    readonly onDidChangeTreeData: vscode.Event<MapTreeItem | undefined> = this._onDidChangeTreeData.event;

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
            const data = await getNPMPackageModelList("@dao3fun/");
            if (data) {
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
    private buildTree(data: ExtendedQuickPickItem[]): MapTreeItem[] {
        return data
            .filter((item) => item.scope === 'dao3fun')
            .map((item) => {
                const treeItem = new MapTreeItem(item.label,
                    String(item.description),
                    new vscode.MarkdownString(item.detail),
                    vscode.TreeItemCollapsibleState.None,
                    item.view,
                    {
                        light: vscode.Uri.file(path.join($context.extensionPath, 'image', 'box-light.svg')),
                        dark: vscode.Uri.file(path.join($context.extensionPath, 'image', 'box-dark.svg'))
                    }
                );
                return treeItem;
            });
    }

    /**
     * 刷新树数据，导致树视图重新获取数据。
     */
    refresh(): void {
        this._onDidChangeTreeData.fire(undefined);
    }
}