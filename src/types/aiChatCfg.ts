import OpenAI from "openai";

export const openai = new OpenAI({
  baseURL: "https://api.fastgpt.in/api/v1",
  apiKey:
    "fastgpt-b0t0MVrZsWUdbAcptBFzE7I0R1WeXnzq8ACwMsPF1Ee8dzuFsf5Vl14KPnrMbGYq",
});

interface AccountConfig {
  chatType: number;
  languageType: string;
}

export function generatePrompt(acc: AccountConfig): string {
  const lang = acc.languageType;
  const templates: Record<number, string> = {
    1: `现在你是一位精通[${lang}]的资深IT开发工程师，你会对我给出的代码进行Debug。注意你需要给出代码中的具体Bug，并且通过代码块的形式提供修改后的代码。接下来你需要调试的代码为：`,
    2: `现在你是一位精通[${lang}]的资深IT开发工程师，请分析代码潜在问题和风险，然后给出优化方向解释，最后提供优化后的完整代码。我给出的代码是：`,
    3: `请作为[${lang}]资深工程师，逐行解析代码并描述理解。要求：用简明易懂的语言，避免专业术语，确保通顺有趣。不要复述<解析>内容，直接回复<问题>：`,
    4: `我正在编辑[${lang}]代码，请大致概括以下代码内容：`,
    5: `请将以下策划思路转化为岛3[${lang}]代码，优先使用知识库中的代码实现：`,
    6: `请为以下代码添加便于理解的注释（直接输出带注释的代码）：`,
    7: `作为[${lang}]老师，向8-14岁学生解释该代码的有趣扩展用法（举3个例子）：`,
    8: `作为[${lang}]老师，向8-14岁学生解释该API的用法及扩展技巧：`,
    9: `作为[${lang}]老师，根据以下代码激发8-14岁学生的创意灵感：`,
    10: `作为[${lang}]老师，拆分以下代码并设计3道相关考题（含答案）：`,
    11: `作为[${lang}]老师，指出以下代码的不足并提出优化方案：`,
    12: `作为[${lang}]老师，根据代码分析学生水平并总结[表扬点/不足点/特别关注点]：`,
    13: `请将以下长函数拆分为带注释的小函数（每个函数需有明确功能）：`,
    90: `请作为[${lang}]专家，详解以下代码问题的原因及修复方法（含步骤示例）：`,
    300: `请分析以下Git差异并生成规范提交说明：`,
    301: `请总结以下Git差异的更新内容及亮点：`,
    302: `请列出以下Git差异涉及的文件变动信息：`,
  };

  return templates[acc.chatType] ?? ``;
}
