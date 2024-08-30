import * as vscode from 'vscode';
import { readFile, getFileSize } from "../../util/fs";
import { Box3Post } from '../../util/request';
import { CommandId } from "../../command";

/**
 * 打开文件选择对话框，允许用户选择文件，然后调用回调函数处理
 * @param options 文件对话框的选项
 * @param callback 选择文件后的回调函数
 */
export default async function openFileSelected(options: vscode.OpenDialogOptions, callback: Function, CommandId?: CommandId) {
    // 显示文件打开对话框，等待用户选择文件
    const result = await vscode.window.showOpenDialog(options);
    // 如果用户选择了文件，则开始上传
    if (result !== undefined) {
        uploadFiles(result, callback, CommandId);
    }
};


/**
 * 上传用户选择的所有文件
 * @param files 被选择的文件数组
 * @param callback 文件上传后的回调函数
 */
async function uploadFiles(files: vscode.Uri[], callback: Function, CommandId?: CommandId): Promise<void> {
    // 遍历每个文件并上传
    for (const fileUri of files) {
        try {
            // 读取文件内容
            const fileContent = await readFile(fileUri.fsPath);
            // 创建一个包含文件内容的 Blob 对象，准备上传
            const blob = new Blob([fileContent], { type: 'application/json' });
            await uploadFile(fileUri, blob, callback);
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
 * 上传单个文件到服务器
 * @param fileUri 文件的 URI
 * @param fileContent 文件的内容，以 Blob 格式
 * @param callback 文件上传后的回调函数
 */
async function uploadFile(fileUri: vscode.Uri, fileContent: Blob, callback: Function): Promise<void> {
    // 创建 FormData 对象，用于提交文件
    const formData = new FormData();
    // 将文件添加到 FormData 对象中
    formData.append('file', fileContent, fileUri.path.split('/').pop());

    try {
        // 准备请求选项
        const requestOptions = {
            url: "file-upload-auth",
            data: formData,
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        };
        // 发送文件上传请求
        const response = await Box3Post(requestOptions);
        // 如果响应异常或状态码不是 200，显示错误消息
        if (!response || response.code !== 200) {
            vscode.window.showErrorMessage(`文件上传失败: ${response.msg}`);
            return;
        }
        response['name'] = fileUri.path.split('/').pop();
        response['size'] = await getFileSize(fileUri.fsPath);
        console.log(response);
        // 调用回调函数处理上传成功的响应
        callback(response);
    } catch (error) {
        // 如果上传过程中发生错误，显示错误消息
        vscode.window.showErrorMessage(`文件上传失败: ${error}`);
    }
}