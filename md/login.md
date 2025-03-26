# 插件登录神岛账号指南

为了将本地代码打包编译并上传至神岛地图，你需要先登录神岛账户并将地图项目与之关联。本指南将帮助你完成登录过程。

## 登录前准备

在开始登录之前，请确保：
- 你已经注册了神岛账号
- 安装了最新版本的ArenaPro插件
- 网络连接正常

## 登录步骤详解

### 1. 打开登录入口

在VSCode的右下角状态栏中找到`Arena图标`（未登录状态为`橙色`）。

![Arena图标位置](../image/QQ_1721718184133.webp)

点击图标后，从弹出的选项中选择`登陆神岛账号[Login BOX3 Account]`。

![选择登录选项界面](../image/QQ20241128-220338.png)

### 2. 配置浏览器用户代理（User-Agent）

登录前需要配置与你神岛账号来源相匹配的**User-Agent**。这一步骤很重要，因为它确保了登录的安全性。

**获取User-Agent：**
1. 访问 [https://passer-by.com/browser/](https://passer-by.com/browser/)
2. 在页面中找到并复制你的浏览器`用户代理`信息

![获取User-Agent的演示](https://static.codemao.cn/pickduck/r1MiBddxkg.gif?hash=FnDE12EtzYOF85UdIFU2tGZrPr-B)

### 3. 输入神岛账户Token

**获取Token：**
1. 确保你已在浏览器中登录神岛账号
2. 访问 [https://code-api-pc.dao3.fun/auth/user](https://code-api-pc.dao3.fun/auth/user)
3. 复制整个JSON文本或仅复制`token`字段

![获取Token的演示](https://static.codemao.cn/pickduck/Hkyxvu_ekg.gif?hash=FmIsFcjEF_1YO2HVd4xDNFZDT3pl)

### 4. 确认登录成功

登录成功后，你会看到以下变化：
- 状态栏的Arena图标变为`绿色`
- 显示你的账号信息
- 系统会弹出登录成功的提示

![登录成功状态](../image/QQ20241128-220642.png)

![账号信息显示](../image/QQ20241128-220736.png)

## 常见问题解答

### 登录失败怎么办？

1. 检查网络连接是否正常
2. 确认User-Agent和Token是否来自同一浏览器环境
3. 验证Token是否过期（如果过期需要重新获取）
4. 确保复制的Token格式正确，没有多余的空格或换行

### Token安全注意事项

- 请勿分享你的Token给他人
- 定期更新Token以确保账号安全
- 如发现异常登录，请立即修改密码并更新Token

### 其他提示

- 建议使用Chrome或Edge浏览器获取登录信息
- 如果多次尝试仍无法登录，可以尝试清除浏览器缓存后重试
- 保持VSCode和Arena插件为最新版本，以获得最佳体验

如果你在登录过程中遇到任何问题，可以通过神岛社区或官方渠道寻求帮助。
