import * as vscode from "vscode";

export class MyCodeActionProvider implements vscode.CodeActionProvider {
    provideCodeActions(document: vscode.TextDocument, range: vscode.Range | vscode.Selection, context: vscode.CodeActionContext, token: vscode.CancellationToken): vscode.ProviderResult<vscode.Command[] | vscode.CodeAction[]> {
        let actions: vscode.CodeAction[] = [];
        const diagnostics = context.diagnostics;
        context.diagnostics.forEach(diagnostic => {
            let action = new vscode.CodeAction("使用Chat吉PT修复", vscode.CodeActionKind.QuickFix);
            const relevantDiagnostics = diagnostics.filter(diagnostic => diagnostic.range.intersection(range) !== undefined);
            action.command = {
                title: "使用Chat吉PT修复",
                command: "ap.chatjpt.quickFix",
                arguments: [document.getText(diagnostic.range), relevantDiagnostics[0].message]
            };
            actions.push(action);
        });
        return actions;
    }
}