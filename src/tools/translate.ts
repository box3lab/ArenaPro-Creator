import { insertString } from "@/utils/data";


/**
 * Replace all instances of a keyword in a string with a new string.
 * @param content The content to search and replace in.
 * @param keyword The keyword to search for.
 * @param replace The function to replace the keyword with.
 * @returns The content with all instances of the keyword replaced.
 * @example
 * const content = "const fs = require('fs');";
 * const newContent = importReplacer(content, "require", path => `./${path}.js`);
 */
function requireReplacer(
    content: string,
    replace: (path: string) => string
) {
    // 如果双引号内包含require语句，提出问题
    if (content.match(/"[^"]*require\(\s*['"][^'"]+['"]\s*\)[^"]*"/g)) {
        throw new Error("Double quotes should not contain require statements.");
    }

    // 匹配require语句
    const requireRegex = /require\(\s*['"]([^'"]+)['"]\s*\)/g;
    return content.replace(requireRegex, (_, path) => {
        return (`require("${replace(path)}")`);
    });
}

function importReplacer(
    content: string,
    replace: (path: string) => string
) {
    // 匹配import语句
    const importRegex = /import\s+((\*\s+as\s+[a-zA-Z_$][a-zA-Z_$0-9]*|[a-zA-Z_$][a-zA-Z_$0-9]*)(\s*,\s*{[^}]+})?|{[^}]+})(\s*from\s*('|")[^'"]+\5)/g;
    const matches = content.match(importRegex);
    if (!matches) { return content; }

    // 更新每个路径
    for (const match of matches) {
        const path = match.match(/('|")[^'"]+\1/);
        if (!path) { continue; }
        content = content.replace(path[0], replace(path[0].slice(1, -1)));
    }

    return content;
}

const JSReplacer = (path: string) => `${path.startsWith("./") ? "" : "./"}${path}.js`;

export {
    requireReplacer,
    importReplacer,
    JSReplacer
};
