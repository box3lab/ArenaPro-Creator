import { createHash } from "node:crypto";
import { auth, userData } from "./request";

export function getSignature(params: Record<string, any>) {
  // 1. 将参数名按照ASCII码从小到大（A～Z）排序
  const paramsArray = Object.keys(params).sort();

  // 2. 按参数名1 = 参数值1 & 参数名2 = 参数值2 进行拼接
  let str = "";
  paramsArray.forEach((keyName) => {
    if (params[keyName] !== null) {
      str += `${keyName}=${params[keyName]}&`;
    }
  });
  // 3. 最后拼接密钥时，先将密钥做一次md5加密后再拼接
  str += `key=${md5("bg5augw2a055ocecjgvc0i0c2f7f361a")}`;

  // 4. 将拼接好的字符串先进行md5加密，再转为大写
  return md5(str).toUpperCase();
}

function md5(input: string): string {
  return createHash("md5").update(input, "utf8").digest("hex");
}

/**
 * 使用上传接口签名
 * @param time 时间戳
 * @param type ugc | avatar
 * @returns 签名
 */
export const getUploadSignature = (time: number, type: "ugc" | "avatar") => {
  const userId = userData?.data?.userId || "";
  const token = auth || "";
  return getSignature({ userId, token, time, type });
};
