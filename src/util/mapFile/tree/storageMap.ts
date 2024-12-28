import * as vscode from "vscode";
import { data, ExtendedQuickPickItem } from "@ap/user/map/getMapStorage";
import { CommandId } from "@ap/command";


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
        public label: string,
        public description: string,
        public tooltip: string,
        public key: string,
        public readonly collapsibleState: vscode.TreeItemCollapsibleState) {
        super(label, collapsibleState);
    }
}

/**
 * 为 Visual Studio Code 中的地图树视图提供数据。
 * 实现 vscode.TreeDataProvider 接口以提供 getTreeItem、getChildren 和 refresh 功能。
 */
export default class StorageMapTreeDataProvider implements vscode.TreeDataProvider<MapTreeItem> {
    // 用于信号树数据已更改的 EventEmitter。
    private _onDidChangeTreeData: vscode.EventEmitter<MapTreeItem | undefined> = new vscode.EventEmitter<MapTreeItem | undefined>();

    // 当树数据发生变化时触发的事件。
    readonly onDidChangeTreeData: vscode.Event<MapTreeItem | undefined> = this._onDidChangeTreeData.event;

    getTreeItem(element: MapTreeItem): vscode.TreeItem {
        return element;
    }

    async getChildren(element?: MapTreeItem | undefined): Promise<MapTreeItem[]> {
        if (!element) {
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
        return data.map((item) => {
            const treeItem = new MapTreeItem(item.label, item.description ?? "", item.detail?.toString() ?? "", item.key, vscode.TreeItemCollapsibleState.None);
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