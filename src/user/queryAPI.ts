import * as vscode from 'vscode';
import { revealSelectedText } from '../util/vscode/getSelectedText';

// 命令执行函数
export function queryAPI() {
    const text = revealSelectedText();
    if (!text || !text.trim()) {
        return;
    }
    vscode.env.openExternal(vscode.Uri.parse('https://www.yuque.com/search?q=' + text + '&type=content&scope=box3lab%2Fapi&tab=book&p=1&sence=searchPage&time_horizon=&sub_type=doc'));
}
