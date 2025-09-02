import path from "path";
import fs from "fs";
import { tempPath } from "@ap/util/tempPath";
import { createDirAndWriteFile } from "@ap/util/fs";

function formatTime() {
  return new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "full",
    timeStyle: "long",
  }).format(new Date());
}

function sanitizePropName(input: string): string {
  // 允许 Unicode 字母/数字、下划线、$；其他字符替换为下划线，并确保标识符首字符合法
  const trimmed = String(input ?? "").trim();
  let base = trimmed.replace(/[^\p{L}\p{N}_$]/gu, "_");
  if (!base) {
    base = "_";
  }
  // 不能以数字开头；若首字符不合法，则前置下划线
  if (!/^[\p{L}_$]/u.test(base)) {
    base = `_${base}`;
  }
  // 合并多余下划线
  base = base.replace(/_+/g, "_");
  return base;
}

function getNodeTypeKey(node: any): string | undefined {
  return node?.value?.data?.type || node?.value?.type;
}

function mapTypeToTs(typeKey?: string): string {
  // 将 UI 节点类型映射到请求的 TS 类型名
  switch (typeKey) {
    case "image":
      return "UiImage";
    case "text":
      return "UiText";
    case "box":
      return "UiBox";
    case "scrollBox":
      return "UiScrollBox";
    case "input":
      return "UiInput";
    default:
      return "UiNode";
  }
}

function mapTypeToPrefix(tsType: string): string {
  // 生成属性名前缀（小驼峰 + 下划线分隔）
  switch (tsType) {
    case "UiImage":
      return "uiImage";
    case "UiText":
      return "uiText";
    case "UiBox":
      return "uiBox";
    case "UiScrollBox":
      return "uiScrollBox";
    case "UiInput":
      return "uiInput";
    default:
      return "uiNode";
  }
}

function collectPathsByScreen(uiTree: Record<string, any>) {
  const root = Object.values(uiTree).find((v: any) => v.parentId === "");
  const result = new Map<string, { path: string; typeTs: string }[]>(); // screenName -> items under screen
  if (!root) {
    return result;
  }

  function walk(
    nodeId: string,
    currentPath: string,
    acc: { path: string; typeTs: string }[]
  ) {
    const node = (uiTree as any)[nodeId];
    if (!node) {
      return;
    }
    const newPath = currentPath ? `${currentPath}/${node.name}` : node.name;
    acc.push({ path: newPath, typeTs: mapTypeToTs(getNodeTypeKey(node)) });
    if (node.childrenIds) {
      for (const childId of node.childrenIds) {
        walk(childId, newPath, acc);
      }
    }
  }

  for (const screenId of (root as any).childrenIds || []) {
    const screenNode = (uiTree as any)[screenId];
    if (!screenNode) {
      continue;
    }
    const all = [] as { path: string; typeTs: string }[];
    walk(screenId, "", all); // paths include screen name as first segment
    const items = all
      .map((it) => {
        const trimmed = it.path.split("/").slice(1).join("/");
        return { path: trimmed, typeTs: it.typeTs };
      })
      .filter((it) => it.path)
      .filter((it) => it.typeTs !== "UiNode"); // 不生成 UiNode 类型
    result.set(screenNode.name, items);
  }
  return result;
}

export async function generateUiIndex(
  uiTree: Record<string, any>,
  mapId: string
) {
  const basePath = tempPath;
  if (!basePath) {
    return;
  }

  const outRoot = path.join(basePath, "client", "UiIndex");
  // 清空输出目录，确保每次同步是干净的
  try {
    fs.rmSync(outRoot, { recursive: true, force: true });
  } catch {}
  const screensDir = path.join(outRoot, "screens");
  const targetIndexFile = path.join(outRoot, "index.ts");
  const targetBaseFile = path.join(outRoot, "ClientUIWindow.ts");

  const byScreen = collectPathsByScreen(uiTree);

  let indexHead = `// 本文件由ArenaPro生成的UI索引工具，UiIndex文件夹均为自动生成，请勿手动修改
// 地图ID: ${mapId}
// 生成时间: ${formatTime()}
`;

  const generated: { screen: string; className: string; fileName: string }[] =
    [];
  for (const [screen, items] of byScreen.entries()) {
    const className = `UiIndex_${screen.replace(/[^a-zA-Z0-9_]/g, "_")}`;
    const fileName = `${className}.ts`;
    generated.push({ screen, className, fileName });
    const __sorted = items
      .filter((i) => i.typeTs !== "UiNode")
      .sort((a, b) => a.path.localeCompare(b.path));
    const __paths = __sorted.map((i) => `    '${i.path}',`).join("\n");

    let fileOut = `// 本文件由ArenaPro生成的UI索引工具，UiIndex文件夹均为自动生成，请勿手动修改
// 屏幕: ${screen}
// 生成时间: ${formatTime()}
import ClientUIWindow from '../ClientUIWindow';

export class ${className} extends ClientUIWindow {
  static readonly PATHS = [
${__paths}
  ] as const;
  constructor(ui: UiScreen) {
    super(ui, ${className}.PATHS);
  }
`;
    // 去重同名 getter（按路径最后一段命名时可能重复），使用全路径兜底；仍重复则追加序号
    const usedNames = new Set<string>();
    const usedCounts = new Map<string, number>();
    __sorted.forEach((it, idx) => {
      const p = it.path;
      const last = p.split("/").pop() || p;
      const prefix = mapTypeToPrefix(it.typeTs);
      let base = sanitizePropName(last);
      let prop = `${prefix}_${base}`;
      if (usedNames.has(prop)) {
        base = sanitizePropName(p.replace(/\//g, "_"));
        prop = `${prefix}_${base}`;
      }
      // 若仍重复，追加递增序号
      if (usedNames.has(prop)) {
        const key = prop;
        const cur = (usedCounts.get(key) ?? 1) + 1; // 从 2 开始
        usedCounts.set(key, cur);
        prop = `${key}_${cur}`;
      }
      usedNames.add(prop);
      fileOut += `  /** 
      * @type ${it.typeTs}
      * @description ${screen}/${p}
      */
  get ${prop}(): ${it.typeTs} { return this.__cache[${className}.PATHS[${idx}]] as ${it.typeTs}; }
`;
    });
    fileOut += `}
`;
    // 写入每个屏幕类文件
    createDirAndWriteFile(path.join(screensDir, fileName), fileOut);
  }

  // 生成 index.ts：导入全部屏幕类，构造表与类型，并导出独立 init()
  let imports = generated
    .map((g) => `import { ${g.className} } from './screens/${g.className}';`)
    .join("\n\n");
  const union = generated.map((g) => `  | ${g.className}`).join("\n");
  const mapEntries = generated
    .map((g) => `  '${g.screen}': ${g.className},`)
    .join("\n");
  let indexBody = `
${imports}


// 内部构造表与类型
const __UiIndexCtorMap = {
${mapEntries}
} as const;

type __AnyUiIndex =
${union}
;

/**
 * 通过屏幕名获取该屏幕对应的 UI 索引实例。
 * 
 * 该索引实例提供了类型安全的快捷属性（如 'uiText_xxx'、'uiImage_xxx'），
 * 你可以直接通过这些属性访问到屏幕下的具体 UI 元素。
 * 
 * 注意：
 * - 屏幕内部同名元素会被自动消重并回退为全路径命名，必要时追加序号，确保属性名唯一。
 * - 如果地图当前并不存在给定名称的屏幕，将返回 'undefined'。
 * - 本函数为默认导出，可直接使用：import find from 'client/UiIndex'。
 * 
 * @param screenName 屏幕名称（如：'home'、'blackground'）。
 * @returns 对应屏幕的 UI 索引实例；若未找到屏幕则返回 'undefined'。
 * 
 * @example
 * import find from '@client/UiIndex';
 * const idx = find('blackground');
 * if (idx) {
 *   // 直接通过强类型属性访问 UI 元素
 *   idx.uiText_content1;
 *   idx.uiImage_logo;
 * }
 */
export default function find<Name extends keyof typeof __UiIndexCtorMap>(
  screenName: Name
): InstanceType<(typeof __UiIndexCtorMap)[Name]> | undefined;
export default function find(
  screenName: keyof typeof __UiIndexCtorMap
): __AnyUiIndex | undefined {
  type ScreenKey = keyof typeof __UiIndexCtorMap;
  const name = screenName as ScreenKey;
  const Ctor = __UiIndexCtorMap[name];
  if (!Ctor) {
    return undefined;
  }
  const uiScreen = UiScreen.getAllScreen().find(
    (s: UiScreen) => s.name === screenName
  );
  if (!uiScreen) {
    return undefined;
  }
  return new Ctor(uiScreen);
}
`;

  createDirAndWriteFile(targetIndexFile, indexHead + indexBody);

  // 生成 ClientUIWindow.ts（仅包含基类，不包含 init）
  const baseFile = `// 本文件由ArenaPro工具自动生成，请勿手动修改
// 生成时间: ${formatTime()}

export default class ClientUIWindow {
  protected __cache: Record<string, UiElement | UiScreen | undefined> = {};
  constructor(
    protected ui?: UiScreen,
    private __paths?: readonly string[]
  ) {
    this.__warmup();
  }
  protected getByPath(path: string): UiScreen | UiElement | undefined {
    const parts = path.split('/').filter(Boolean);
    let cur: UiScreen | UiElement | undefined = this.ui;
    for (const name of parts) {
      cur = cur?.findChildByName?.(name);
    }
    return cur;
  }
  private __warmup() {
    if (!this.ui || !this.__paths?.length) {
      return;
    }
    for (const p of this.__paths) {
      this.__cache[p] = this.getByPath(p);
    }
  }
}
`;
  createDirAndWriteFile(targetBaseFile, baseFile);
}
