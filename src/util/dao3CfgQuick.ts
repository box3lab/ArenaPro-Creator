import * as vscode from 'vscode';
import * as path from 'path';
import { CommandId } from "../command";
let codeLenses: vscode.CodeLens[] = [];
let command: vscode.Command;

export class dao3CfgProvider implements vscode.CodeLensProvider {
    public async provideCodeLenses(document: vscode.TextDocument, token: vscode.CancellationToken): Promise<vscode.CodeLens[]> {
        codeLenses = [];
        const regex = new RegExp(/(?:"map"\s*:\s*\{)([\s\S]*)(\})/);
        const text = document.getText();
        let matches;
        if ((matches = regex.exec(text)) !== null) {
            const line = document.lineAt(document.positionAt(matches.index).line);
            createsCodeLens(line.range);
        }
        return codeLenses;
    }
}

function createsCodeLens(range: vscode.Range) {
    command = {
        // 显示的内容
        title: "$(extensions-editor-label-icon) 扩展地图链接",
        // 鼠标点击触发的事件
        command: CommandId.file_mapTool,
        tooltip: '获取该神岛账号下的扩展地图，若没有扩展地图权限请找吉吉喵申请开通'
    };
    // 注册进入codelen
    codeLenses.push(new vscode.CodeLens(range, command));

    command = {
        // 显示的内容
        title: "$(notebook-kernel-select) 游玩端数据",
        // 鼠标点击触发的事件
        command: CommandId.map_playData,
        tooltip: '获取该项目地图的游玩数据，未上架地图无法获取数据'

    };
    // 注册进入codelen
    codeLenses.push(new vscode.CodeLens(range, command));

    command = {
        // 显示的内容
        title: "$(breakpoints-view-icon) 打开创作端",
        // 鼠标点击触发的事件
        command: CommandId.map_showMap,
    };
    // 注册进入codelen
    codeLenses.push(new vscode.CodeLens(range, command));
}



