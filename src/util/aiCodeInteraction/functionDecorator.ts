import * as vscode from 'vscode';
import * as path from 'path';
import { showBar } from './functionMenu';
import { isActivated } from "../tempPath";
import { CommandId } from "../../command";
let editor: vscode.TextEditor;
let range: vscode.Range | undefined;
let decorationsOptions: vscode.TextEditorDecorationType | null;



export function highlightFunction() {
    if (!editor || !range) { return; }
    editor.selection = new vscode.Selection(range.start, range.end);
    editor.revealRange(range);
    showBar(editor.document.getText(range));
    vscode.commands.executeCommand('setContext', CommandId.chatjpt_fastFunction_activated, false);
}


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
 * 在符号列表中查找指定名称的符号
 * @param symbols 符号列表
 * @param name 名称
 * @returns 符合条件的符号或undefined
 */
function findFunctionSymbol(symbols: vscode.DocumentSymbol[], name: string): vscode.DocumentSymbol | undefined {
    for (const symbol of symbols) {
        // 如果符号名称匹配，则返回该符号
        if (symbol.name === name) {
            return symbol;
        }
        // 如果符号有子符号，则递归查找
        if (symbol.children) {
            const found = findFunctionSymbol(symbol.children, name);
            if (found) {
                return found;
            }
        }
    }
    return undefined;
}



/**
 * 在编辑器中弹出提示信息。
 * 
 * 此函数用于在Visual Studio Code编辑器中创建一种装饰，以提示用户可以执行某个特定命令。
 * 它通过在指定行上添加一个图标和悬停信息来实现，这些信息提示用户可以使用'快速询问'功能。
 * 如果必要的编辑器实例、范围或装饰选项未定义，则函数将直接返回，不执行任何操作。
 */
function popUpPrompt() {
    // 检查编辑器和范围是否已定义，如果没有定义，则直接返回。
    if (!editor || !range) { return; }
    // 检查装饰选项是否已定义，如果没有定义，则直接返回。
    if (!decorationsOptions) { return; }

    // 创建一个Markdown字符串，用于显示提示信息，其中包括一个图标和一个链接到命令的说明。
    const msg = new vscode.MarkdownString('$(arena-chatjpt-icon) [快速询问(Alt/Option+Q)](command:' + CommandId.chatjpt_fastFunction + ')');
    // 设置Markdown字符串为受信任的，这样它可以包含HTML代码。
    msg.isTrusted = true;
    // 启用主题图标支持，使得Markdown字符串可以显示VS Code主题中的图标。
    msg.supportThemeIcons = true;

    // 定义装饰选项，它包括一个范围、悬停信息和装饰选项。
    const decorationOptions = [
        {
            // 定义装饰的范围，即在指定行的整个长度上显示装饰。
            range: new vscode.Range(range.start.line, 0, range.start.line, editor.document.lineAt(range.start.line).range.end.character),
            // 设置悬停信息为之前创建的Markdown字符串，当用户将鼠标悬停在装饰上时，将显示这些信息。
            hoverMessage: msg,
            // 应用之前定义的装饰选项。
            options: decorationsOptions
        }
    ];

    // 在编辑器中应用装饰，使用之前定义的装饰选项和装饰选项数组。
    editor.setDecorations(decorationsOptions, decorationOptions);
    vscode.commands.executeCommand('setContext', CommandId.chatjpt_fastFunction_activated, true);
}


export function init(context: vscode.ExtensionContext) {
    decorationsOptions = vscode.window.createTextEditorDecorationType({
        isWholeLine: true,
        gutterIconPath: path.join(context.extensionPath, 'image', 'jpt.svg'),
        gutterIconSize: '13px',
    });
}

export async function onChatjptFunctionDecorator(event: vscode.TextEditorSelectionChangeEvent) {
    // 检查扩展是否已激活，如果没有激活，则直接返回，不执行任何操作。
    if (!isActivated && !decorationsOptions) {
        return;
    }

    // 如果选择变化不是由鼠标操作引起，则不执行任何操作。
    if (event.kind !== vscode.TextEditorSelectionChangeKind.Mouse) { return; }

    // 如果当前编辑器中的文档语言不是 TypeScript，则不执行任何操作。
    if (event.textEditor.document.languageId !== 'typescript') { return; }

    // 更新编辑器引用，以便后续使用。
    editor = event.textEditor;

    // 根据当前选中的位置，尝试获取所选中函数的范围。
    range = await getFunctionRange(editor.document, event.selections[0].active);

    // 如果成功获取到函数范围，则显示提示信息。
    if (range && editor) {
        popUpPrompt();
    } else {
        vscode.commands.executeCommand('setContext', CommandId.chatjpt_fastFunction_activated, false);
        // 如果没有获取到函数范围且没有装饰选项，则不执行任何操作。
        if (!decorationsOptions) { return; }
        // 如果没有获取到函数范围，则清除任何现有的装饰。
        event.textEditor.setDecorations(decorationsOptions, []);
    }
}