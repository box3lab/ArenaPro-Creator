
import simpleGit from 'simple-git';
import getFilePath from "../vscode/getFilePath";
import { showErrorMessage, showInformationMessage } from "../vscode/message";
import { arenaErrorMsg } from "../vscode/errorMsg";

/**
 * 获取Git差异
 * 
 * 该函数旨在通过调用Git命令来获取代码库的差异。它首先尝试执行Git的diff命令，
 * 如果成功，则返回差异结果；如果失败，它将捕获错误并打印到控制台，
 * 同时显示一个错误消息，说明当前项目没有Git或者无法获取差异日志。
 * 
 * @returns {Promise<string | void>} 返回Git差异日志的Promise，如果出错则不返回任何内容
 */
export async function getDiff(args: string[]): Promise<string | void> {
    // 调用getGit函数获取simpleGit实例，并执行diff命令，传入特定的参数来获取差异
    return getGit().diff(args)
        .then(diff => {
            // 如果命令执行成功，返回差异结果
            return diff;
        })
        .catch(error => {
            // 如果命令执行失败，打印错误到控制台，并显示错误消息
            console.error(error);
            showErrorMessage(arenaErrorMsg.THE_CURRENT_PROJECT_DOES_NOT_HAVE_GIT_AND_THE_DIFF_LOG_CANNOT_BE_OBTAINED);
        });
}

/**
 * 获取Git实例
 * 
 * 该函数创建并返回一个simpleGit实例，用于执行Git命令。它通过调用getFilePath函数获取基目录，
 * 并将该基目录作为参数传递给simpleGit函数。
 * 
 * @returns {SimpleGit} 返回一个配置了基目录的simpleGit实例
 */
function getGit() {
    // 创建并返回一个simpleGit实例，基目录为getFilePath函数返回的路径或空字符串
    return simpleGit({ baseDir: getFilePath() ?? '' });
}