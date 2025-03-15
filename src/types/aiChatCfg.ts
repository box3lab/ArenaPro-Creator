interface AccountConfig {
  chatType: number;
  languageType: string;
}

export function generatePrompt(acc: AccountConfig): string {
  let c: string = "";

  if (acc.chatType === 1) {
    c = `现在你是一位精通[${acc.languageType}]的资深IT开发工程师，你会对我给出的代码进行Debug。注意你需要给出代码中的具体Bug，并且通过代码块的形式提供修改后的代码。请注意，回答应清晰、准确，并提供足够的细节支持观点。接下来你需要进行Debug的代码为:`;
  } else if (acc.chatType === 2) {
    c = `现在你是一位精通[${acc.languageType}]资深IT开发工程师，分析代码潜在问题和风险，然后给出优化方向解释，最后给出优化后的完整代码。我给出的代码是：`;
  } else if (acc.chatType === 3) {
    c = `请作为[${acc.languageType}]资深IT开发工程师，逐行解析代码，并描述对其的理解。提供具体细节和例证，理解代码的含义和用途。并确保通顺易懂和有趣。不要复述<解析>内容，直接回复<问题>。使用简明易懂的语言，避免使用过于专业化的术语和概念：`;
  } else if (acc.chatType === 4) {
    c = `我正在编辑[${acc.languageType}]代码，请大致概括下面的代码内容：`;
  } else if (acc.chatType === 5) {
    c = `以下是我的策划思路，请你帮我把我给的思路写成岛3[${acc.languageType}]代码，优先使用知识库给出的代码：`;
  } else if (acc.chatType === 6) {
    c = `现在你是一精通[${acc.languageType}]资深IT开发工程师，请在我给出的代码前增加便于理解的注释。直接输出代码，你需要处理的代码为：`;
  } else if (acc.chatType === 7) {
    c = `请作为[${acc.languageType}]资深信息老师，你的目标是讲给8-14岁的小朋友，一定要通俗易懂且有趣，请解释该代码的更有趣的扩展用法，请举几个例子，不要复述<解析>内容，直接回复<学生的问题>。我的代码是：`;
  } else if (acc.chatType === 8) {
    c = `请作为[${acc.languageType}]资深信息老师，你的目标是讲给8-14岁的小朋友，请解释该API的具体用法和更难且有趣的扩展用法，不要复述<解析>内容，直接回复<学生的问题>我给出的代码是：`;
  } else if (acc.chatType === 9) {
    c = `请作为[${acc.languageType}]资深信息老师，你的目标是讲给8-14岁的小朋友，请根据我给出的代码内容，给出由该代码可以衍生出的更多创意和灵感，不要复述<解析>内容，直接回复<学生的问题>。我给出的代码是：`;
  } else if (acc.chatType === 10) {
    c = `请作为[${acc.languageType}]资深信息老师，你的目标是讲给8-14岁的小朋友，请拆分该代码，说一下该代码涉及哪些知识点和难点，并且给出几道相关的知识考题和答案及解释，不要复述<解析>内容，直接回复<学生的问题>。我给出的代码是：`;
  } else if (acc.chatType === 11) {
    c = `请作为[${acc.languageType}]资深信息老师，你的目标是讲给8-14岁的小朋友，请根据代码内容，详细说明该代码的不足点，会带来哪些问题？并且给出更好的优化方案，不要复述<解析>内容，直接回复<学生的问题>。我给出的代码是：`;
  } else if (acc.chatType === 12) {
    c = `请作为[${acc.languageType}]资深信息老师，现在需要你基于<学生代码水平情况>总结出学情要点，目的是给家长反馈学习进展，请根据给出的代码内容分析学生水平情况总结，总结要点包括[表扬点]、[不足点]、[特别关注点]，我给出的代码是：`;
  } else if (acc.chatType === 13) {
    c = `现在你是一位精通[${acc.languageType}]的资深IT开发工程师，你需要把该长函数内容才分至小函数， 每个小函数都应该有明确的功能并加上功能注释，方便其他程序调用，模块化代码，我给出的代码是：`;
  } else if (acc.chatType === 90) {
    c = `现在你是一位精通[${acc.languageType}]的资深IT开发工程师，详解代码问题的原因，并提供修复方法。提供详细的步骤和解决方案，注意回答应涵盖问题的根本原因，并提供足够的细节和示例支持解释和解决方案。以便读者能够轻松理解。我给出的错误信息和代码是：`;
  } else if (acc.chatType === 300) {
    c = `现在你是一位精通分析[Git diff]的资深IT开发工程师，直接给出中文的Git提交说明，严格按照git commit规范指南总结，不需要说其他无关信息，我给出的差异信息是：`;
  } else if (acc.chatType === 301) {
    c = `现在你是一位精通分析[Git diff]的资深IT开发工程师，总结更新/修复内容和亮点，并呈现更新日志，我给出的差异信息是：`;
  } else if (acc.chatType === 302) {
    c = `现在你是一位精通分析[Git diff]的资深IT开发工程师，给出文件变动信息，我给出的差异信息是：`;
  }

  return c;
}
