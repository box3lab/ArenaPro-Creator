/**
 * UI 树遍历与路径收集工具
 *
 * 提供：
 * - generateUiPaths：从某个节点开始递归生成 UI 元素路径集合
 * - collectUiTraversalData：从整棵 UI 树中收集屏幕名称与元素路径
 */

export function generateUiPaths(
  uiData: Record<string, any>,
  nodeId: string,
  currentPath: string,
  paths: Set<string>
) {
  // 取当前节点
  const node = uiData[nodeId];
  if (!node) {
    return;
  }

  // 生成新的路径串（父路径/当前名称），并加入结果集合
  const newPath = currentPath ? `${currentPath}/${node.name}` : node.name;
  paths.add(newPath);

  // 递归遍历子节点
  if (node.childrenIds) {
    for (const childId of node.childrenIds) {
      generateUiPaths(uiData, childId, newPath, paths);
    }
  }
}

/**
 * 从 UI 树中收集信息：
 * - screenNames：根下一级（屏幕）节点名称列表
 * - elementPaths：所有包含“/”的元素路径（即非屏幕层级的节点路径）
 */
export function collectUiTraversalData(uiTree: Record<string, any>) {
  // 存放所有路径（含屏幕名）
  const allPaths = new Set<string>();
  const screenNames: string[] = [];

  // 找到根节点（parentId 为空字符串）
  const root = Object.values(uiTree).find((v: any) => v.parentId === "");
  if (root) {
    // 根节点的直接子节点视为“屏幕”，并从每个屏幕向下递归生成路径
    for (const childId of (root as any).childrenIds || []) {
      const screenNode = (uiTree as any)[childId];
      if (screenNode) {
        screenNames.push(screenNode.name);
      }
      generateUiPaths(uiTree, childId, "", allPaths);
    }
  }

  // 只保留包含“/”的路径，过滤掉仅有屏幕名的顶层路径
  const elementPaths = Array.from(allPaths).filter((p) => p.includes("/"));
  return { screenNames, elementPaths };
}
