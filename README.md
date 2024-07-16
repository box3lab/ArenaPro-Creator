# ArenaPro_VSCode

## 如何使用？

1. 安装插件后，打开一个空文件夹  
2. 打开Visual Studio Code终端(ctrl+j)，输入"`npx create-arena-project . `"创建一个新的Arena项目
3. 配置工作区根目录中的`dao3.config.json`

### 配置

在配置文件(`dao3.config.json`)中，你可以配置编译和上传行为

#### 用户代理

用户代理是一个用于验证身份的字符串，你可以从浏览器中获取，步骤如下：

- Edge/Chrome
1. 打开浏览器的开发者工具(F12)
2. 在`控制台(Console)`中输入`navigator.userAgent`，回车
3. 将获取到的内容填入配置文件中的`<userAgent>`字段，不包括单引号

#### Token

在登录ArenaPro时，会要求输入Token，你可以从浏览器中获取，步骤如下：

- Edge/Chrome
1. 打开浏览器的开发者工具(F12)
2. 打开`应用程序(Application)`选项卡
3. 在左侧的导航中找到`储存->Cookies`，点击`https://dao3.fun`，在右侧预览区中找到`名称(Key)`为authorization的一项，复制其`值(Value)`字段（并且`Domain`字段为`.dao3.fun`）
4. Token通常以`eyJ0e`开头，将其填入登录框中

2. **上传行为**

当编写完文件后，在VSCode编辑区右下角点击ArenaPro，选择`构建项目并上传`，即可将项目上传至ArenaPro

## 问题反馈

如果您在使用过程中遇到任何问题，联系我们

> QQ群：492953731

