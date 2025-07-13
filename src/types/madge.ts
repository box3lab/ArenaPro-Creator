import { getPathAndFileName2Config } from "@ap/util/vscode/getPathAndFileName2Config";
import madge from "madge";
import path from "path";
import fs from "fs";
import { $context } from "@ap/extension";
import getFilePath from "@ap/util/vscode/getFilePath";
import nodeGraphView from "@ap/webView/webView";

export async function getMadgeData(isClient: boolean) {
  // 确定是客户端还是服务端
  const type = isClient ? "client" : "server";
  const typeName = isClient ? "客户端" : "服务端";

  // 构造 madge 需要的路径
  const config = await getPathAndFileName2Config();
  const madgePath = path.join(
    getFilePath() ?? "",
    type,
    config?.[type].path ?? "",
  );

  // 获取依赖关系数据
  const dependencyGraph = await madge(madgePath, {
    includeNpm: true,
    tsConfig: path.join(getFilePath() ?? "", type, "tsconfig.json"),
    webpackConfig: path.join(getFilePath() ?? "", type, "webpack.config.js"),
  }).then((res) => res.obj());
  // 准备要写入 JS 文件的数据
  const jsContent = `const title = '${typeName}脚本';\nconst isClient = ${isClient};\nconst rawData = ${JSON.stringify(dependencyGraph, null, 2)};`;

  // 写入数据到 nodeGraph.js
  fs.writeFileSync(
    path.join($context.extensionPath, "assets", "nodeGraph.js"),
    jsContent,
    "utf8",
  );
  nodeGraphView();
}
