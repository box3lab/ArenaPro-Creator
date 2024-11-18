/**
 * 临时路径变量，用于多根目录下存储暂时性的文件路径。
 * 这个变量可以在不同的模块或函数中共享，以存储和传递临时文件路径。
 * 值为null时表示尚未分配或初始化路径。
 */
export let tempPath: string | undefined;

export let isActivated: boolean = true;

export function setTempPath(path: string | undefined) {
    tempPath = path;
}

export function setActivated(is: boolean) {
    isActivated = is;
}