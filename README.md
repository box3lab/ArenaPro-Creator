# ArenaPro_VSCode

## 如何使用？

1. 安装插件后，打开一个空文件夹  
2. 打开Visual Studio Code终端(ctrl+j)，输入"`npx create-arena-project . `"创建一个新的Arena项目
3. 配置工作区根目录中的`dao3.config.json`

### 配置

在配置文件(`dao3.config.json`)中，你可以配置编译和上传行为

1. **编译行为**

一个完整编译配置是这样的: 

```json
{
    "ArenaPro": {
        "file": {
            "typescript": {
                // temp文件夹
                "temp": "./temp",

                // server文件夹
                "server": "./server",
                // server入口文件名，可选
                "serverEntry": "App.ts",
                
                // client文件夹
                "client": "./client",
                // client入口文件名，可选
                "clientEntry": "clientApp.js",
                
                // 是否启用严格模式，在非严格模式下将不会有TS错误提示，可选
                "strict": true
            },
            // 用户代理，需要从浏览器中获取，见下文
            "userAgent": "<userAgent>",
            // 是否允许混用JS文件，可选
            "allowJs": false,
            // 是否开启开发模式，开发模式下打包速度更快，可选
            "development": false
        },
        "map": {
            // 地图ID
            "id": "<mapId>",
            // 编辑哈希
            "editHash": "<editHash>",
            // 游玩哈希，可选
            "playHash": "<playHash>"
        }
    }
}
```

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

