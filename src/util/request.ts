
import axios from 'axios';
import * as vscode from "vscode";
import { login } from "../user/accountsLogin";
import { getPackageJson } from '../util/packageJson';
import { PackageConfig } from 'src/types/config';
import { showErrorMessage } from "../util/vscode/message";
// 定义一个URL字符串，用于指定API的地址。这个地址是用于扩展与后端服务通信的。
let stagingUrl: string = 'https://staging-code-api-pc.dao3.fun/';
let prodUrl: string = 'https://code-api-pc.dao3.fun/';

// 导出一个变量，用于存储VS Code扩展的上下文。这在扩展的生命周期中可能被设置和访问。
export let vscodeExtensionContext: vscode.ExtensionContext;

// 导出一个用户账户信息对象，方便直接访问用户账户信息。
export let userData: Record<string, any> = {};

// 导出一个授权令牌变量，这个令牌用于授权访问受保护的资源。
export let auth: string = "";

/**
 * 设置VS Code扩展的上下文。
 * 这个函数被设计为在扩展激活时被调用，以便存储当前的扩展上下文。
 * 
 * @param context VS Code扩展上下文对象，包含了扩展的相关信息和API。
 */
export async function setVSCodeExtensionContext(context: vscode.ExtensionContext) {
    vscodeExtensionContext = context;
    auth = vscodeExtensionContext?.globalState.get<string>('box3auth') ?? '';
    if (!await login(false)) {
        auth = '';
    }
};
/**
 * 设置用户授权信息。
 * 
 * 该函数用于存储用户的授权上下文信息，以便在后续的操作中使用。
 * 
 * @param context {string} - 用户的授权上下文字符串。
 */
export function setUserAuth(context: string) {
    auth = context;
    vscodeExtensionContext?.globalState.update('box3auth', auth);
};

/**
 * 设置用户数据。
 * 
 * 该函数用于存储用户数据到全局变量中，以便在应用程序的其他部分访问。
 * 它接受一个包含任意属性的对象作为参数，这个对象将被用作用户数据。
 * 
 * @param context 包含用户数据的对象。
 */
export function setUserData(context?: Record<string, any>) {
    if (context) {
        userData = context;
    } else {
        userData = {};
        auth = '';
        vscodeExtensionContext?.globalState.update('box3auth', '');
        vscode.window.showInformationMessage(`神岛账户退出成功`);
    }
};

/**
 * 设置请求头信息。 
 * @param headers 一个键值对对象，用于存储请求头的信息。键是头部字段的名称，值是头部字段的值。
 * @returns 返回更新后的请求头对象。
 */
async function setHeader(headers: Record<string, any>) {
    // 设置Content-Type头部，指定数据格式为JSON
    headers["Content-Type"] = "application/json";
    // 设置Authorization头部，用于身份验证。这里的auth变量应事先定义并包含有效的认证信息。
    headers["Authorization"] = auth;
    // 设置User-Agent头部，模拟浏览器发送请求，以避免一些服务器对非浏览器请求的限制。
    const ua = await getPackageJson<PackageConfig["file"]>("file");
    headers["User-Agent"] = ua?.userAgent || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 Edg/126.0.0.0';
    headers["X-Dao-Ua"] = ua?.userAgent || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 Edg/126.0.0.0';
    return headers;

}

/**
 * 使用axios库发送一个POST请求。
 * @param {Object} prop - 请求配置对象。
 * @param {string} prop.url - 请求的URL路径。
 * @param {any} prop.data - 发送的数据。
 * @param {any} [prop.headers] - 请求的头部信息，默认为空对象。
 * @returns {Promise<Record<string, any>>} - 返回一个Promise，解析为API响应的数据部分。
 */
export async function Box3Post(prop: {
    url: string,
    data: any,
    headers?: Record<string, any>
}): Promise<Record<string, any>> {
    // const pkg = await getPackageJson<PackageConfig["file"]>("file");
    // const url = pkg && pkg.dev ? stagingUrl : prodUrl;

    prop.headers = await setHeader(prop.headers ?? {});
    return (await axios.post(prodUrl + prop.url, prop.data, { headers: prop.headers })).data;
};
/**
 * 使用axios库发送一个GET请求。
 * @param {Object} prop - 请求配置对象。
 * @param {string} prop.url - 请求的URL路径。
 * @param {any} [prop.headers] - 请求的头部信息，默认为空对象。
 * @returns {Promise<Record<string, any>>} - 返回一个Promise，解析为API响应的数据部分。
 */
export async function Box3Get(prop: {
    url: string,
    headers?: Record<string, any>
}): Promise<Record<string, any>> {
    // const pkg = await getPackageJson<PackageConfig["file"]>("file");
    // const url = pkg && pkg.dev ? stagingUrl : prodUrl;

    prop.headers = await setHeader(prop.headers ?? {});
    return (await axios.get(prodUrl + prop.url, { headers: prop.headers })).data;
};

/**
 * 使用axios库发送一个普通的GET请求。
 * @param {Object} prop - 请求配置对象。
 * @param {string} prop.url - 请求的URL路径。
 * @param {any} [prop.headers] - 请求的头部信息，默认为空对象。
 * @returns {Promise<Record<string, any>>} - 返回一个Promise，解析为API响应的数据部分。
 */
export async function get(prop: {
    url: string,
    headers?: Record<string, any>
}): Promise<string> {
    return (await axios.get(prop.url, { headers: prop.headers })).data;
};

/**
 * 将给定的HTML字符串转义为安全的字符串。
 * 
 * 此函数用于将用户输入的HTML代码转义，以防止跨站脚本（XSS）攻击。
 * 它通过替换特定的HTML字符实体来实现转义，确保输出的字符串在HTML环境中安全使用。
 * 
 * @param {string} unsafe - 需要转义的HTML字符串。
 * @returns {string} - 转义后的安全字符串。
 */
export function escapeHtml(unsafe: string): string {
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}