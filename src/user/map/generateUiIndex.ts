import path from "path";
import fs from "fs";
import { tempPath } from "@ap/util/tempPath";
import { createDirAndWriteFile } from "@ap/util/fs";
import { getPackageJson } from "@ap/util/packageJson";
import { PackageConfig } from "@ap/types/config";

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

function collectPathsByScreen(
  uiTree: Record<string, any>,
  namePrefix?: string
) {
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
    // 仅当节点名满足指定前缀（若配置了前缀）时，才纳入统计；若未配置前缀，则全部纳入
    if (!namePrefix || String(node.name || "").startsWith(namePrefix)) {
      acc.push({ path: newPath, typeTs: mapTypeToTs(getNodeTypeKey(node)) });
    }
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

  // 读取包内配置以决定是否按前缀过滤 UI 节点
  const arenaProFileConfig =
    await getPackageJson<PackageConfig["file"]>("file");
  const uiIndexNamePrefix: string =
    arenaProFileConfig?.typescript.client.uiIndexPrefix || "";

  const byScreen = collectPathsByScreen(uiTree, uiIndexNamePrefix);

  let indexHead = `// 本文件由ArenaPro生成的UI索引工具，UiIndex文件夹均为自动生成，请勿手动修改
// 地图ID: ${mapId}
// 生成时间: ${formatTime()}
//
// - 可在 dao3.config.json -> file.typescript.client.uiIndexPrefix 中设置标签前缀（例如："U_"）。
// - 仅当节点名以此前缀开头时，才会生成对应的强类型 getter；且 getter 名会剥离此前缀。
// - 若未设置该前缀，将对所有节点生成 getter。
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
    super(ui, ${className}.PATHS, ${className}.META);
  }
  // 元信息：与 PATHS 一一对应，用于调试、过滤和检索
  static readonly META = [
${__sorted
  .map((i, idx) => {
    const last = (i.path.split("/").pop() || i.path).replace(/`/g, "\\`");
    return `    { path: ${className}.PATHS[${idx}], type: '${i.typeTs}', name: '${last}' },`;
  })
  .join("\n")}
  ] as const;
`;
    // 去重同名 getter（按路径最后一段命名时可能重复），使用全路径兜底；仍重复则追加序号
    const usedNames = new Set<string>();
    const usedCounts = new Map<string, number>();
    const stripPrefix = (name: string): string => {
      const n = String(name || "");
      if (!uiIndexNamePrefix) {
        return n;
      }
      return n.startsWith(uiIndexNamePrefix)
        ? n.slice(uiIndexNamePrefix.length)
        : n;
    };
    __sorted.forEach((it, idx) => {
      const p = it.path;
      const last = p.split("/").pop() || p;
      const prefix = mapTypeToPrefix(it.typeTs);
      // 若配置了前缀，生成属性名时从节点名中剥离该前缀
      const strippedLast = stripPrefix(last) || last;
      let base = sanitizePropName(strippedLast);
      let prop = `${prefix}_${base}`;
      if (usedNames.has(prop)) {
        // 兜底：使用全路径，但对最后一段仍做前缀剥离
        const segs = p.split("/");
        if (segs.length > 0) {
          const tail = segs[segs.length - 1];
          segs[segs.length - 1] = stripPrefix(tail) || tail;
        }
        base = sanitizePropName(segs.join("_"));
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

// 缓存：同一屏幕名的索引实例只构建一次，后续重复调用直接复用
const __UiIndexCache = new Map<string, __AnyUiIndex>();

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
): Name extends keyof typeof __UiIndexCtorMap
  ? InstanceType<(typeof __UiIndexCtorMap)[Name]> | undefined
  : never;
// eslint-disable-next-line no-redeclare
export default function find(
  screenName: keyof typeof __UiIndexCtorMap
): __AnyUiIndex | undefined {
  type ScreenKey = keyof typeof __UiIndexCtorMap;
  const name = screenName as ScreenKey;
  const Ctor = __UiIndexCtorMap[name];
  if (!Ctor) {
    return undefined;
  }
  // 若已有缓存，直接返回
  const cached = __UiIndexCache.get(String(screenName));
  if (cached) {
    return cached;
  }
  const uiScreen = UiScreen.getAllScreen().find(
    (s: UiScreen) => s.name === screenName
  );
  if (!uiScreen) {
    return undefined;
  }
  const instance = new Ctor(uiScreen) as __AnyUiIndex;
  __UiIndexCache.set(String(screenName), instance);
  return instance;
}
`;

  createDirAndWriteFile(targetIndexFile, indexHead + indexBody);

  // 生成 ClientUIWindow.ts（仅包含基类，不包含 init）
  const baseFile = `// 本文件由ArenaPro工具自动生成，请勿手动修改
// 生成时间: ${formatTime()}

/**
 * ClientUIWindow 是所有 UiIndex_XXX 屏幕索引类的基类。
 *
 * 职责：
 * - 维护屏幕内各 UI 元素的路径缓存，避免重复查找。
 * - 提供按路径查找元素的基础方法。
 * - 在构造时根据传入的 PATHS 进行一次性预热，以提升后续 getter 访问的性能。
 *
 * 成员说明：
 * - ui: 构造时注入的 UiScreen 实例，即目标屏幕。
 * - __paths: 该屏幕下需要缓存的 UI 元素完整路径列表，由具体 UiIndex_XXX 子类提供。
 * - __meta: 与 __paths 一一对应的元信息列表，包含 path、type、name。
 * - __cache: 以完整路径为键的缓存表，值为 UiElement 或 UiScreen。
 */
type UiKind = 'UiBox' | 'UiImage' | 'UiInput' | 'UiScrollBox' | 'UiText';

export default class ClientUIWindow {
  /** 以完整路径为键的元素缓存表 */
  protected __cache: Record<string, UiElement | UiScreen | undefined> = {};
  /** 与 __paths 对齐的元信息 */
  private __meta?: ReadonlyArray<Readonly<{ path: string; type: UiKind; name: string }>>;

  /**
   * @param ui 目标屏幕实例
   * @param __paths 需要预热缓存的完整路径列表
   */
  constructor(
    protected ui?: UiScreen,
    private __paths?: ReadonlyArray<string>,
    meta?: ReadonlyArray<Readonly<{ path: string; type: UiKind; name: string }>>
  ) {
    this.__meta = meta;
    this.__warmup();
  }

  /**
   * 根据完整路径查找 UI 元素。路径以斜杠分隔，从屏幕根开始。
   * 例如: root/boxA/textB
   * @param path 完整路径
   * @returns 找到则返回 UiScreen 或 UiElement，否则返回 undefined
   */
  protected getByPath(path: string): UiScreen | UiElement | undefined {
    const parts = path.split('/').filter(Boolean);
    let cur: UiScreen | UiElement | undefined = this.ui;
    for (const name of parts) {
      cur = cur?.findChildByName?.(name);
    }
    return cur;
  }

  /**
   * 按 __paths 进行一次性预热，将每个路径对应的元素写入 __cache。
   * 若 ui 或 __paths 为空则直接返回。
   */
  private __warmup() {
    if (!this.ui || !this.__paths?.length) {
      return;
    }
    for (const p of this.__paths) {
      this.__cache[p] = this.getByPath(p);
    }
  }

  /**
   * 获取当前屏幕的 PATHS 列表。
   */
  public getPaths(): ReadonlyArray<string> {
    return (this.__paths as ReadonlyArray<string>) || [];
  }

  /**
   * 获取当前屏幕的 Meta 列表。
   */
  public getMeta(): ReadonlyArray<{ path: string; type: UiKind; name: string }> {
    return (this.__meta as ReadonlyArray<{ path: string; type: UiKind; name: string }>) || [];
  }

  /**
   * 按条件过滤当前屏幕下的 UI 元素。
   *
   * @returns 命中的 { path, type, name, el } 列表；若无命中则返回 undefined
   *
   * @example
   * // 仅按类型：返回 UiText 元素命中
   * const texts = idx?.findBy('UiText');
   *
   * // 类型 + 条件：此时 el 被收窄为 UiImage | undefined
   * const imgs = idx?.findBy('UiImage', (meta, el) => meta.name === "img_1" && el?.visible === true);
   * 
   * // 不指定类型
   * const hits = idx?.findBy((meta, el) => meta.name.includes('btn'));
   */
  public findBy(
    predicate: (
      /** 元数据 */
      meta: Readonly<{ path: string; name: string }>,
      /** UI元素 */
      el: UiElement | undefined
    ) => boolean
  ): Array<{ path: string; name: string; el: UiElement | undefined }> | undefined;
  public findBy<K extends UiKind>(
    /** 指定UI类型 */
    kind: K,
    predicate?: (
      /** 元数据 */
      meta: Readonly<{ path: string; name: string }>,
      /** 指定后的UI元素 */
      el: (
        K extends 'UiBox' ? UiBox :
        K extends 'UiImage' ? UiImage :
        K extends 'UiInput' ? UiInput :
        K extends 'UiScrollBox' ? UiScrollBox :
        K extends 'UiText' ? UiText :
        UiElement
      ) | undefined
    ) => boolean
  ): Array<{
    /** 元素路径*/
    path: string;
    /** 节点名称*/
    name: string;
    /** UI元素 */
    el: (
      K extends 'UiBox' ? UiBox :
      K extends 'UiImage' ? UiImage :
      K extends 'UiInput' ? UiInput :
      K extends 'UiScrollBox' ? UiScrollBox :
      K extends 'UiText' ? UiText :
      UiElement
    ) | undefined;
  }> | undefined;

  // 实现体
  public findBy(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    kindOrPredicate: any,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    maybePredicate?: any
  ): Array<{ path: string; name: string; el: UiElement | undefined }> | undefined {
    const out: Array<{ path: string; name: string; el: UiElement | undefined }> = [];
    const paths = this.__paths || [];
    const hasKind = typeof kindOrPredicate === 'string';
    const kind: UiKind | undefined = hasKind ? kindOrPredicate as UiKind : undefined;
    const predicate: (m: Readonly<{ path: string; name: string }>, e: UiElement | undefined) => boolean =
      hasKind ? (maybePredicate ?? (() => true)) : kindOrPredicate;

    for (let i = 0; i < paths.length; i++) {
      const p = paths[i] as string;
      const meta = (this.__meta?.[i] ?? { path: p, type: 'UiBox', name: p.split('/').pop() || p }) as Readonly<{
        path: string;
        type: UiKind;
        name: string;
      }>;
      if (kind && meta.type !== kind) {
        continue;
      };
      const el = this.__cache[p] as UiElement | undefined;
      if (predicate(meta, el)) {
        out.push({ ...meta, el });
      }
    }
    return out.length ? out : undefined;
  }

  /**
   * 按类型分组返回当前屏幕下的元素命中，元素类型已随分组收窄。
   * 不应用谓词，等价于对每种类型调用一次 \`findBy(kind)\`。
   * 
   * @example
   * const groups = idx?.groupByType();
   */
  public groupByType(): {
    UiBox: Array<{ path: string; name: string; el: UiBox | undefined }>;
    UiImage: Array<{ path: string; name: string; el: UiImage | undefined }>;
    UiInput: Array<{ path: string; name: string; el: UiInput | undefined }>;
    UiScrollBox: Array<{ path: string; name: string; el: UiScrollBox | undefined }>;
    UiText: Array<{ path: string; name: string; el: UiText | undefined }>;
  } {
    const buckets = {
      UiBox: [] as Array<{ path: string; name: string; el: UiBox | undefined }>,
      UiImage: [] as Array<{ path: string; name: string; el: UiImage | undefined }>,
      UiInput: [] as Array<{ path: string; name: string; el: UiInput | undefined }>,
      UiScrollBox: [] as Array<{ path: string; name: string; el: UiScrollBox | undefined }>,
      UiText: [] as Array<{ path: string; name: string; el: UiText | undefined }>,
    };

    const paths = this.__paths || [];
    for (let i = 0; i < paths.length; i++) {
      const p = paths[i] as string;
      const meta = (this.__meta?.[i] ?? { path: p, type: 'UiBox', name: p.split('/').pop() || p }) as Readonly<{
        path: string;
        type: UiKind;
        name: string;
      }>;
      const elAny = this.__cache[p] as UiElement | undefined;
      switch (meta.type) {
        case 'UiBox':
          buckets.UiBox.push({ path: meta.path, name: meta.name, el: elAny as UiBox | undefined });
          break;
        case 'UiImage':
          buckets.UiImage.push({ path: meta.path, name: meta.name, el: elAny as UiImage | undefined });
          break;
        case 'UiInput':
          buckets.UiInput.push({ path: meta.path, name: meta.name, el: elAny as UiInput | undefined });
          break;
        case 'UiScrollBox':
          buckets.UiScrollBox.push({ path: meta.path, name: meta.name, el: elAny as UiScrollBox | undefined });
          break;
        case 'UiText':
          buckets.UiText.push({ path: meta.path, name: meta.name, el: elAny as UiText | undefined });
          break;
      }
    }
    return buckets;
  }
}
`;
  createDirAndWriteFile(targetBaseFile, baseFile);
}
