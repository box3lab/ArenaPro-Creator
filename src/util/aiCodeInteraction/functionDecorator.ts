import * as vscode from 'vscode';
import { showBar } from './functionMenu';
import { isActivated } from "../tempPath";

/**
 * 高亮给定编辑器中的函数范围
 * @param editor 文本编辑器实例
 * @param range 函数的范围
 */
function highlightFunctionRange(editor: vscode.TextEditor, range: vscode.Range) {
    editor.selection = new vscode.Selection(range.start, range.end);
    editor.revealRange(range);
    showBar(editor.document.getText(range));
}


/**
 * 异步获取当前光标位置所在函数的范围
 * @param document 文本文档实例
 * @param position 光标位置
 * @returns 函数的范围或undefined
 */
async function getFunctionRange(document: vscode.TextDocument, position: vscode.Position): Promise<vscode.Range | undefined> {
    // 获取光标位置的单词范围
    const wordRange = document.getWordRangeAtPosition(position, /\w+/);
    if (!wordRange) { return undefined; }
    // 获取单词的文本内容
    const word = document.getText(wordRange);

    // 执行命令获取文档中的所有函数符号
    const symbols = await vscode.commands.executeCommand<vscode.DocumentSymbol[]>('vscode.executeDocumentSymbolProvider', document.uri);

    // 在符号列表中查找对应的函数符号
    const functionSymbol = findFunctionSymbol(symbols, word);
    if (!functionSymbol) {
        return undefined;
    }

    // 返回函数符号的范围
    const range = new vscode.Range(functionSymbol.range.start, functionSymbol.range.end);
    return range;
}

/**
 * 在符号列表中查找指定名称的函数符号
 * @param symbols 符号列表
 * @param functionName 函数名称
 * @returns 符合条件的函数符号或undefined
 */
function findFunctionSymbol(symbols: vscode.DocumentSymbol[], functionName: string): vscode.DocumentSymbol | undefined {
    for (const symbol of symbols) {
        // 如果符号名称匹配且类型为函数，则返回该符号
        if (symbol.name === functionName && symbol.kind === vscode.SymbolKind.Function) {
            return symbol;
        }
        // 如果符号有子符号，则递归查找
        if (symbol.children) {
            const found = findFunctionSymbol(symbol.children, functionName);
            if (found) {
                return found;
            }
        }
    }
    return undefined;
}

// 存储上一次选择变更的时间
let lastSelectionChangeTime: number | null = null;

// 监听文本编辑器的选择变更事件
vscode.window.onDidChangeTextEditorSelection(async (event) => {
    if (!isActivated) {
        return;
    }
    // 忽略鼠标引起的选区变更
    if (event.kind !== vscode.TextEditorSelectionChangeKind.Mouse) { return; }
    // 忽略不是ts语言
    if (event.textEditor.document.languageId !== 'typescript') { return; }
    let range;
    let editor;
    const currentTime = Date.now();
    // 如果这不是第一次选择变更或两次变更时间间隔大于300ms
    if (lastSelectionChangeTime !== null) {
        const timeSinceLastChange = currentTime - lastSelectionChangeTime;
        if (timeSinceLastChange < 300) {
            editor = event.textEditor;
            // 获取第一个选区的活动位置
            const selection = event.selections[0];
            const document = editor.document;
            const position = selection.active;
            // 异步获取该位置所在函数的范围
            range = await getFunctionRange(document, position);
        }
    }
    // 如果有函数范围和编辑器实例，则高亮函数范围
    if (range && editor) {
        highlightFunctionRange(editor, range);
    }
    // 更新上一次选择变更的时间
    lastSelectionChangeTime = currentTime;
});