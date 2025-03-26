import * as vscode from "vscode";
import { nPost, userData } from "@ap/util/request";
import { showErrorMessage } from "@ap/util/vscode/message";
import { arenaErrorMsg } from "@ap/util/vscode/errorMsg";
import { generatePrompt, openai } from "@ap/types/aiChatCfg";
import { UserDataRootObject } from "@ap/types/config";
import { userDataToChat } from "./chatjpt";

export async function handleCreateChat(
  message: {
    chatType: number;
    msg: string;
  },
  callback: (
    chatMsg: any,
    data: {
      auth: {};
      ua: {};
      userData: UserDataRootObject;
    },
  ) => void,
) {
  const data = userDataToChat();
  if (data) {
    const chatCompletion = await openai.chat.completions.create({
      messages: [
        {
          role: "system",
          content: generatePrompt({
            chatType: message.chatType,
            languageType: "TypeScript",
          }),
        },
        { role: "user", content: message.msg },
      ],
      model: "Deepseek-r1",
      stream: true,
    });

    for await (const chatMsg of chatCompletion) {
      callback(chatMsg, data);
    }
  } else {
    showErrorMessage(arenaErrorMsg.LOG_IN_TO_THE_SHINJIMA_ACCOUNT);
  }
}
