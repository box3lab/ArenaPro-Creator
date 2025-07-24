import axios from "axios";

const decoder = new TextDecoder();

// 发送请求到FastGPT的知识库，仅查询知识库的内容
export async function onlyKnowledgeBase(msg: string) {
  const resp = await axios.post(
    "https://api.fastgpt.in/api/v1/chat/completions",
    {
      chatId: "knowledge-base",
      messages: [
        {
          content: msg,
          role: "user",
        },
      ],
    },
    {
      headers: {
        Authorization:
          "Bearer fastgpt-bq00K2XrVUvxVQg1RkSPlzMqvM3K5Z70bO2YTruF9IuNmSWsxM22huZ4p5cYG",
        "Content-Type": "application/json",
      },
      maxContentLength: Infinity,
    },
  );

  return resp.data;
}
