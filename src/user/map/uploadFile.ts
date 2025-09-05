import * as vscode from "vscode";
import { Box3Post } from "@ap/util/request";
import { CommandId } from "@ap/command";
import fs from "fs/promises";
import path from "path";
import FormData from "form-data";
import { getUploadSignature } from "@ap/util/sign";
/**
 * 打开文件选择对话框，允许用户选择文件，然后调用回调函数处理
 * @param options 文件对话框的选项
 * @param callback 选择文件后的回调函数
 */
export default async function openFileSelected(
  options: vscode.OpenDialogOptions,
  callback: (res: resType, localName?: string) => void,
  CommandId?: CommandId
) {
  // 显示文件打开对话框，等待用户选择文件
  const result = await vscode.window.showOpenDialog(options);
  // 如果用户选择了文件，则开始上传
  if (result !== undefined) {
    uploadFiles(result, callback, CommandId);
  }
}

/**
 * 上传用户选择的所有文件
 * @param files 被选择的文件数组
 * @param callback 文件上传后的回调函数
 */
async function uploadFiles(
  files: vscode.Uri[],
  callback: (res: resType, localName?: string) => void,
  CommandId?: CommandId
): Promise<void> {
  // 遍历每个文件并上传
  for (const fileUri of files) {
    try {
      await uploadFile(fileUri, callback);
    } catch (error) {
      // 如果文件读取失败，显示错误消息
      vscode.window.showErrorMessage(`读取文件失败: ${error}`);
    }
  }
  setTimeout(() => {
    if (CommandId) {
      vscode.commands.executeCommand(CommandId);
    }
  }, 500);
}

/**
 * 上传文件返回结果
 */
export type resType = {
  code: number;
  msg: string;
  data: {
    isSuccess: true;
    msg: null;
    dir: string;
    fileName: string;
    fullPath: string;
    url: string;
    versionId: string;
  };
  traceId: string;
};
/**
 * 上传文件到服务器
 * @param fileUri 文件的 URI
 * @param callback 文件上传后的回调函数
 */
async function uploadFile(
  fileUri: vscode.Uri,
  callback: (res: resType, localName?: string) => void
): Promise<void> {
  try {
    const u8 = await fs.readFile(fileUri.fsPath);
    let formData = new FormData();
    formData.append("file", u8, {
      filename: path.basename(fileUri.fsPath),
      contentType: "application/octet-stream",
    });

    const time = Date.now();
    const sign = getUploadSignature(time, "ugc");

    // 准备请求选项
    const requestOptions = {
      url: `/file/uploadObject?sign=${sign}&time=${time}&type=ugc`,
      data: formData,
      headers: {
        "Content-Type": "multipart/form-data",
      },
    };
    // 发送文件上传请求
    const response = await Box3Post(requestOptions, "文件上传");
    // 如果响应异常或状态码不是 200，显示错误消息
    if (!response || response.code !== 200) {
      vscode.window.showErrorMessage(`文件上传失败: ${response.msg}`);
      return;
    }
    // 调用回调函数处理上传成功的响应（携带本地文件名，供调用方生成索引）
    callback(response as resType, path.basename(fileUri.fsPath));
  } catch (error) {
    // 如果上传过程中发生错误，显示错误消息
    vscode.window.showErrorMessage(`文件上传失败: ${error}`);
  }
}
