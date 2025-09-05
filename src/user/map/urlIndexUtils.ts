export function parseExistingJson(content: string): Map<string, string> {
  const map = new Map<string, string>();
  try {
    // Strip // and /* */ comments before JSON.parse
    const withoutLineComments = content.replace(/(^|\s)\/\/.*$/gm, "");
    const withoutBlockComments = withoutLineComments.replace(
      /\/\*[\s\S]*?\*\//g,
      ""
    );
    const obj = JSON.parse(withoutBlockComments) as Record<string, string>;
    for (const k of Object.keys(obj)) {
      const v = obj[k];
      if (typeof v === "string") {
        map.set(k, v);
      }
    }
  } catch {}
  return map;
}
