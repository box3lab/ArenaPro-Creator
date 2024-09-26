import * as vscode from "vscode";
import { getBox3MapPhotoList, ExtendedQuickPickItem } from "@ap/user/map/getMapPhotoList";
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
    constructor(public label: string, public collapsibleState: vscode.TreeItemCollapsibleState) {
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

    getChildren(element?: MapTreeItem): Thenable<MapTreeItem[]> {
        if (!element) {
            return Promise.resolve([
            ]);
        }
        return Promise.resolve([]);
    }

    /**
     * 刷新树数据，导致树视图重新获取数据。
     */
    refresh(): void {
        this._onDidChangeTreeData.fire(undefined);
    }
}