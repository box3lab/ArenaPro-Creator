import path from "path";
import { tempPath } from "@ap/util/tempPath";
import { createDirAndWriteFile, read, ReadMode } from "@ap/util/fs";
import {
  showInformationMessage,
  showWarningMessage,
} from "@ap/util/vscode/message";

export type UrlEntry = {
  name: string; // original file name (with extension)
  value: string; // url or hash
};

function toPascalCase(input: string): string {
  const s = String(input ?? "").trim();
  if (!s) {
    return "_";
  }
  const parts = s
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .split(" ")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1));
  const out = parts.join("");
  return out.match(/^[A-Za-z_]/) ? out : `_${out}`;
}

function formatTime() {
  return new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "full",
    timeStyle: "long",
  }).format(new Date());
}

function buildEnumScaffold(enumName: string): string {
  const header = `/*\n  本文件为本地维护的资源索引（不存储于 BOX3 引擎中）。\n  推荐通过 ArenaPro 的“上传资源”功能追加资源，系统会自动更新本文件；\n  也支持手动补充，但请严格遵守 TS/枚举 语法。\n  资源由你自行维护，请及时做好备份；支持跨地图使用（即使不是副图）。\n  生成时间: ${formatTime()}\n*/\n\n`;
  return header + `export enum ${enumName} {\n}\n`;
}

function parseExistingEnum(
  content: string,
  enumName: string
): Map<string, string> {
  const map = new Map<string, string>();
  const enumBodyMatch = content.match(
    new RegExp(
      `export\\s+enum\\s+${enumName}\\s*{([\\s\\S]*?)}`,
      "m"
    )
  );
  if (!enumBodyMatch) {
    return map;
  }
  const body = enumBodyMatch[1];
  const re = /(\w+)\s*=\s*['"]([^'\"]*)['"]/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(body))) {
    map.set(m[1], m[2]);
  }
  return map;
}

function findEnumInsertIndex(content: string, enumName: string): number {
  const enumStart = content.search(
    new RegExp(`export\\s+enum\\s+${enumName}\\s*{`, "m")
  );
  if (enumStart < 0) {
    return -1;
  }
  // Find the matching closing brace '}' for this enum.
  // Simple approach: find the first '}' after enumStart.
  // This assumes no nested braces inside enum, which is true for simple enums.
  const closingIndex = content.indexOf("}", enumStart);
  return closingIndex;
}

function ensureTrailingNewline(text: string): string {
  return text.endsWith("\n") ? text : text + "\n";
}

// removed: makeUniqueKey (no longer used; keys are not auto-renamed)

export async function appendToEnumIndex(
  fileName: string,
  enumName: string,
  newItems: UrlEntry[]
) {
  const basePath = tempPath;
  if (!basePath) {
    return;
  }

  const outFile = path.join(basePath, "client", "UiIndex", "assets", fileName);

  // Read existing file or create scaffold
  let existingText = "";
  try {
    const buf = await read(outFile, { mode: ReadMode.READ });
    if (typeof buf === "string") {
      existingText = buf;
    }
  } catch {}

  let text = existingText;
  if (
    !text ||
    !new RegExp(`export\\s+enum\\s+${enumName}\\s*{`).test(text)
  ) {
    text = buildEnumScaffold(enumName);
  }

  // Build existing map to handle duplicates by value (skip duplicates)
  const existingMap = parseExistingEnum(text, enumName);

  // Determine insertion index (before closing brace)
  let insertAt = findEnumInsertIndex(text, enumName);
  if (insertAt < 0) {
    // Fallback: rebuild scaffold
    text = buildEnumScaffold(enumName);
    insertAt = findEnumInsertIndex(text, enumName);
    if (insertAt < 0) {
      return; // should not happen
    }
  }

  // Prepare lines to append
  const lines: string[] = [];
  const skipped: { key: string; reason: "key" | "value" }[] = [];
  for (const it of newItems) {
    const base = path.parse(it.name).name;
    let key = toPascalCase(base);

    // 1) Skip if identifier already exists
    if (existingMap.has(key)) {
      skipped.push({ key, reason: "key" });
      continue;
    }

    // 2) Skip if same value already exists (do not modify existing entries)
    let hasSameValue = false;
    for (const [, v] of existingMap.entries()) {
      if (v === it.value) {
        hasSameValue = true;
        break;
      }
    }
    if (hasSameValue) {
      skipped.push({ key, reason: "value" });
      continue;
    }

    // Append formatted line with two-space indent and trailing comma
    lines.push(`  ${key} = "${it.value}",`);

    // Update existing map to include the newly added key/value to avoid duplicates within batch
    existingMap.set(key, it.value);
  }

  if (lines.length === 0) {
    // nothing new to append; still notify if there were duplicates
    if (skipped.length > 0) {
      const keyDup = skipped.filter((s) => s.reason === "key");
      const valDup = skipped.filter((s) => s.reason === "value");
      const list = (arr: { key: string }[]) => {
        const ks = arr.map((x) => x.key);
        const head = ks.slice(0, 5).join("、");
        return ks.length > 5 ? `${head} 等` : head;
      };
      const keysMsg = keyDup.length
        ? `，标识符重复 ${keyDup.length}（${list(keyDup)}）`
        : "";
      const valsMsg = valDup.length
        ? `，值重复 ${valDup.length}（${list(valDup)}）`
        : "";
      const msg = `已存在 ${skipped.length} 个资源${keysMsg}${valsMsg}，已跳过写入。`;
      showWarningMessage(msg);
    }
    return;
  }

  // Insert lines before the closing brace, keeping existing content intact
  const before = text.slice(0, insertAt);
  const after = text.slice(insertAt);
  const insertion = ensureTrailingNewline(before) + lines.join("\n") + "\n";
  const finalText = insertion + after;

  await createDirAndWriteFile(outFile, finalText);

  // If any items were skipped, notify user after successful append
  if (skipped.length > 0) {
    const keyDup = skipped.filter((s) => s.reason === "key");
    const valDup = skipped.filter((s) => s.reason === "value");
    const list = (arr: { key: string }[]) => {
      const ks = arr.map((x) => x.key);
      const head = ks.slice(0, 5).join("、");
      return ks.length > 5 ? `${head} 等` : head;
    };
    const keysMsg = keyDup.length
      ? `，标识符重复 ${keyDup.length}（${list(keyDup)}）`
      : "";
    const valsMsg = valDup.length
      ? `，值重复 ${valDup.length}（${list(valDup)}）`
      : "";
    const msg = `已追加 ${lines.length} 个新资源；另有 ${skipped.length} 个资源已存在${keysMsg}${valsMsg}，已跳过写入。`;
    showInformationMessage(msg);
  }
}
