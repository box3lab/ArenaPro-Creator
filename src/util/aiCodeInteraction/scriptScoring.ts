import axios from "axios";
import fs from "fs";
import getFilePath from "../vscode/getFilePath";
import path from "path";
import * as vscode from "vscode";
import {
  showErrorMessage,
  showInformationMessage,
  showProgress,
} from "../vscode/message";
import { arenaErrorMsg } from "../vscode/errorMsg";

// API配置
const OPENAI_API_KEY =
  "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";
const OPENAI_BASE_URL = "https://openrouter.ai/api/v1";
const AI_MODEL = "google/gemini-2.0-flash-exp:free";

// 接口定义
interface Script {
  name: string;
  content: string;
}

interface ProjectScripts {
  serverScripts: Script[];
  clientScripts: Script[];
  error?: string;
}

/**
 * 递归获取目录下所有脚本文件
 */
function getAllScriptFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) {
    console.log(`目录不存在: ${dir}`);
    return [];
  }

  const fileList: string[] = [];

  function scanDirectory(currentDir: string) {
    const files = fs.readdirSync(currentDir);

    files.forEach((file) => {
      const filePath = path.join(currentDir, file);
      const stat = fs.statSync(filePath);

      if (stat.isDirectory()) {
        scanDirectory(filePath); // 递归扫描子目录
      } else if (/\.(js|ts|jsx|tsx)$/.test(file)) {
        fileList.push(filePath); // 只添加JS/TS脚本文件
      }
    });
  }

  scanDirectory(dir);
  return fileList;
}

/**
 * 收集项目中的所有脚本
 */
async function collectProjectScripts(): Promise<ProjectScripts> {
  try {
    const rootPath = getFilePath();
    if (!rootPath) {
      throw new Error("无法获取项目根路径");
    }

    // 获取服务端和客户端路径
    const serverPath = path.join(rootPath, "server", "src");
    const clientPath = path.join(rootPath, "client", "src");

    // 扫描文件
    const serverFiles = getAllScriptFiles(serverPath);
    const clientFiles = getAllScriptFiles(clientPath);

    console.log(`找到服务端脚本: ${serverFiles.length} 个`);
    console.log(`找到客户端脚本: ${clientFiles.length} 个`);

    // 读取服务端脚本
    const serverScripts = serverFiles.map((file) => ({
      name: path.relative(serverPath, file),
      content: fs.readFileSync(file, "utf8"),
    }));

    // 读取客户端脚本
    const clientScripts = clientFiles.map((file) => ({
      name: path.relative(clientPath, file),
      content: fs.readFileSync(file, "utf8"),
    }));

    return { serverScripts, clientScripts };
  } catch (e) {
    console.error("获取脚本失败: ", e);
    return {
      serverScripts: [],
      clientScripts: [],
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

/**
 * 获取AI评估系统提示
 */
function getAISystemPrompt(): string {
  return `
你是js语言的老师，请你根据代码进行打分。
满分100分，60分为及格。你要严格打分。
🔍 评估说明

评分权重分布
评估维度	权重	核心考察点
工程复杂度	20%	代码规模与功能实现的匹配度、功能完整性
技术严谨性	30%	语法正确性、边界条件处理、异常捕获机制
架构合理性	25%	模块化设计、职责单一性、扩展接口设计
代码可维护性	15%	命名规范、注释质量、代码复用性
最佳实践	10%	性能优化、安全编码、资源回收
重大缺陷判定规则

存在语法错误导致程序无法运行
未实现核心功能（如游戏逻辑未完成）
存在严重安全漏洞（如SQL注入/XSS风险）

应该按照代码工程量大小，给出不同的分数。不应该只有少量的代码，而打出高分。这样对于完整的中大型游戏不公平。
输出应该详细，如果代码里面有明显的错误，应该直接指出，并附上原始代码和改进代码，让开发者明确知道自己代码的问题。

评分透明化：
可提供分项得分明细表（如：工程复杂度17/20，技术严谨性25/30）
📝 教学反馈模板
markdown

## 🌟 闪光点

- [具体优点描述]

## 🛠️ 改进建议
1. 功能完整性（分数：_____/20）

 - 具体理由

 - 代码文件名字
 
 - 代码内容

 - 其他补充
 
2. 技术严谨性（分数：_____/30）

 - 具体理由

 - 代码文件名字
 
 - 代码内容

 - 其他补充

3. 架构合理性（分数：_____/25）

 - 具体理由

 - 代码文件名字
 
 - 代码内容

 - 其他补充

4. 代码可维护性（分数：_____/15）

 - 具体理由

 - 代码文件名字
 
 - 代码内容

 - 其他补充

5. 最佳实践（分数：_____/10）

 - 具体理由

 - 代码文件名字
 
 - 代码内容
    
 - 其他补充
 
## 🏆 最终得分：[分数]分（[评级]）

最后，应当详细输出内容，不要带有与模版无关字眼。不一定套用模版格式，但MD格式应当清晰，美观。
`;
}

/**
 * 请求AI评估代码
 */
async function requestAIEvaluation(scriptsContent: any): Promise<string> {
  try {
    console.log("正在向AI发送评估请求...");
    const response = await axios.post(
      `${OPENAI_BASE_URL}/chat/completions`,
      {
        model: AI_MODEL,
        messages: [
          { role: "system", content: getAISystemPrompt() },
          { role: "user", content: JSON.stringify(scriptsContent) },
        ],
        stream: false,
      },
      {
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
      },
    );

    return response.data.choices[0].message.content;
  } catch (e) {
    console.error("AI 评估请求失败: ", e);
    return `# 评估失败\n\n请求AI评估时出现错误: ${e}`;
  }
}

/**
 * 保存评估报告
 */
function saveReport(reportPath: string, content: string): void {
  try {
    fs.writeFileSync(reportPath, content, { encoding: "utf-8" });
    const fileUri = vscode.Uri.file(reportPath);
    vscode.commands.executeCommand("markdown.showPreview", fileUri);

    console.log(`AI评估内容已写入: ${reportPath}`);
  } catch (e) {
    console.error("保存报告失败:", e);
  }
}

export async function getAIScriptReport() {
  // 显示一个进度条，用于指示构建和上传的总体进度。
  await showProgress("脚本评估报告", async (progress) => {
    // 1. 获取项目路径
    const projectPath = getFilePath();
    if (!projectPath) {
      console.error("无法获取项目路径，请确保在VS Code中打开了项目");
      return;
    }
    progress.report({ message: "正在扫描项目脚本文件..." });
    console.log(`项目根路径: ${projectPath}`);

    // 2. 收集脚本
    const scripts = await collectProjectScripts();

    if (scripts.error) {
      console.error(arenaErrorMsg.SCAN_PROCESS_ERROR, scripts.error);
      showErrorMessage(arenaErrorMsg.SCAN_PROCESS_ERROR + scripts.error);
      return;
    }

    console.log(
      `共扫描到 ${scripts.serverScripts.length} 个服务端脚本和 ${scripts.clientScripts.length} 个客户端脚本`,
    );

    if (
      scripts.serverScripts.length === 0 &&
      scripts.clientScripts.length === 0
    ) {
      console.log(arenaErrorMsg.NO_SCRIPT_FOUND);
      showErrorMessage(arenaErrorMsg.NO_SCRIPT_FOUND);
      return;
    }

    // 3. 准备AI评估内容
    const scriptsContent = {
      serverScripts: scripts.serverScripts,
      clientScripts: scripts.clientScripts,
    };
    progress.report({ message: "正在获取Ai评估脚本报告，请等待..." });
    // 4. 获取AI评估
    const aiReport = await requestAIEvaluation(scriptsContent);

    // 5. 保存评估报告
    if (aiReport) {
      const reportFilePath = path.join(projectPath, "AIScriptReport.md");
      saveReport(reportFilePath, aiReport);
    } else {
      showErrorMessage(arenaErrorMsg.GET_AI_REPORT_ERROR);
    }
  });
}
