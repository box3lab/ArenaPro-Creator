
import axios from 'axios';
let userData: string = '';
let url: string = 'https://staging-code-api-pc.dao3.fun/';
let auth: string = "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJ0eXAiOiJBQ0NFU1NfVE9LRU4iLCJpc3MiOiJjb2RlX2F1dGhfc2VydmljZSIsInN1YiI6IjI4NjY3OTMxNTI3MjMzNSIsImp0aSI6ImM3OWYyMzQyLWMzOTMtNGE4NS05MWMyLWFlYTAxMTEyMjg3OCIsImlhdCI6MTcxOTk4MzUzOCwiY2lkIjoxLCJhaHQiOjY0LCJ1c2giOiI1ZjQ1OTE2ODlmNzE5MjRkYmQxZTk1ZTQ3YWVjNGVkNyJ9.kDZCHrsjEm715N0PtuSNIs-K85cuQOGeUXHR110fmSU";
/**
 * 使用axios库发送一个POST请求。
 * @param {Object} prop - 请求配置对象。
 * @param {string} prop.url - 请求的URL路径。
 * @param {any} prop.data - 发送的数据。
 * @param {any} [prop.headers] - 请求的头部信息，默认为空对象。
 * @returns {Promise<any>} - 返回一个Promise，解析为API响应的数据部分。
 */
export async function Box3Post(prop: {
    url: string,
    data: any,
    headers?: Record<string, any>
}) {
    prop.headers = prop.headers ?? {};
    prop.headers["Content-Type"] = "application/json";
    prop.headers["Authorization"] = auth;
    prop.headers["User-Agent"] = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 Edg/126.0.0.0';
    return (await axios.post(url + prop.url, prop.data, { headers: prop.headers })).data;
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