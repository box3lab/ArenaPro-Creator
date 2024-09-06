import * as vscode from 'vscode';
import * as path from 'path';
import { CommandId } from "../../command";
import { getPackageJson } from '../packageJson';
import { PackageConfig } from 'src/types/config';
import { mapLish, getBox3MapList } from '../../user/map/getMapList';
let codeLenses: vscode.CodeLens[] = [];
export class dao3CfgProvider implements vscode.CodeLensProvider {
    public async provideCodeLenses(document: vscode.TextDocument, token: vscode.CancellationToken): Promise<vscode.CodeLens[]> {
        codeLenses = [];
        findPatternInText(new RegExp(/(?:"map"\s*:\s*\{)([\s\S]*)(\})/), createsMapCodeLens, document);
        let output = await getPackageJson<PackageConfig["outputAndUpdate"]>("outputAndUpdate") ?? ['_bundle.js'];
        findPatternInText(new RegExp(/(?:"outputAndUpdate"\s*:\s*\[)([\s\S]*)(\])/), createsOutputAndUpdateCodeLens, document, output);
        return codeLenses;
    }
}

async function findPatternInText(pattern: RegExp, createCodeLensFunction: (range: vscode.Range, output?: string[]) => void, document: vscode.TextDocument, output?: string[]) {
    let text = document.getText();
    let regex = new RegExp(pattern);
    let matches;

    if ((matches = regex.exec(text)) !== null) {
        const line = document.lineAt(document.positionAt(matches.index).line);
        createCodeLensFunction(line.range, output);
    }
}

async function createsMapCodeLens(range: vscode.Range) {
    let data1 = await getMapByEditHashAndId();
    let title1 = "扩展地图链接";
    let tooltip1 = "获取该神岛账号下的扩展地图";
    if (data1) {
        title1 = "扩展地图：" + data1.label;
        tooltip1 = data1.detail ?? "";
    }
    let command1 = {
        title: "$(extensions-editor-label-icon) " + title1,
        command: CommandId.file_mapTool,
        tooltip: tooltip1
    };
    let command2 = {
        title: "$(notebook-kernel-select) 游玩端数据",
        command: CommandId.map_playData,
        tooltip: '获取该项目地图的游玩数据，未发布地图无法获取数据'

    };
    let command3 = {
        title: "$(breakpoints-view-icon) 打开创作端",
        command: CommandId.map_showMap,
    };
    codeLenses.push(
        new vscode.CodeLens(range, command1),
        new vscode.CodeLens(range, command2),
        new vscode.CodeLens(range, command3),
    );
}


async function getMapByEditHashAndId() {
    return getPackageJson<PackageConfig>('map')
        .then(async (packageJson) => {
            if (packageJson) {
                const editHash = packageJson.editHash;
                const id = packageJson.id;
                if (editHash && id) {
                    if (!mapLish) {
                        await getBox3MapList();
                    }
                    return mapLish.find(mapLish => mapLish.editHash === editHash && mapLish.description === id);
                }
            }
        });
}

function createsOutputAndUpdateCodeLens(range: vscode.Range, output: string[] | undefined) {
    if (output) {
        let command1 = {
            title: "$(output) 编译输出文件名：" + output[0],
            command: CommandId.file_outputName,
            tooltip: '选择输出列表下的指定值，用于指定编译后的文件名。系统会自动加上前缀区分'
        };
        codeLenses.push(new vscode.CodeLens(range, command1));
    }
}



