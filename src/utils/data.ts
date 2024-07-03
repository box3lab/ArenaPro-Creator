
/**
 * Insert a string into another string at a specific index.
 */
function insertString(originalStr: string, insertStr: string, index: number): string {
    const start = originalStr.slice(0, index);
    const end = originalStr.slice(index);
    return `${start}${insertStr}${end}`;
}

export {
    insertString
};
