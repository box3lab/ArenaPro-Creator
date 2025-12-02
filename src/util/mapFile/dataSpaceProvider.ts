import * as vscode from "vscode";

import { CommandId } from "@ap/command";

let codeLenses: vscode.CodeLens[] = [];
export class dataSpaceProvider implements vscode.CodeLensProvider {
  public async provideCodeLenses(
    document: vscode.TextDocument,
    token: vscode.CancellationToken
  ): Promise<vscode.CodeLens[]> {
    codeLenses = [];
    let dataSpaceTs = document.getText();
    let output = dataSpaceTs ?? {};
    findPatternInText(
      new RegExp(
        /storage\.get(?:(Data|Group)Storage)\(\s*(['"`])([^'"`]+)\2\s*\)/
      ),
      createsMapCodeLens,
      document,
      output
    );
    return codeLenses;
  }
}

async function findPatternInText(
  pattern: RegExp,
  createCodeLensFunction: (
    line: vscode.TextLine,
    output: Record<string, any>
  ) => void,
  document: vscode.TextDocument,
  output: string
) {
  let text = document.getText();
  let regex = new RegExp(pattern, "g");
  let matches: RegExpExecArray | null;

  while ((matches = regex.exec(text)) !== null) {
    const line = document.lineAt(document.positionAt(matches.index).line);
    const storageType = matches[1] === "Group" ? "Group" : "Data";
    const key = matches[3];
    const info = {
      storageType,
      key,
      fullMatch: matches[0],
      originalOutput: output,
    } as Record<string, any>;
    createCodeLensFunction(line, info);
  }
}

async function createsMapCodeLens(
  line: vscode.TextLine,
  output: Record<string, any>
) {
  const isGroup = output.storageType === "Group";
  const storageTypeLabel = isGroup ? "群组" : "";

  let command = {
    title:
      "$(debug-disconnect) 查看[" +
      output.key +
      "]" +
      storageTypeLabel +
      "数据空间",
    command: isGroup
      ? CommandId.map_treeDataMapLinkGroupStorage
      : CommandId.map_treeDataMapLinkDataStorage,
    arguments: [output.key],
  } as vscode.Command;
  codeLenses.push(new vscode.CodeLens(line.range, command));
}
