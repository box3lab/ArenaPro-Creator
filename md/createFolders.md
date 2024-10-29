## 第一步：创建一个空文件夹

![创建一个空文件夹的截图](https://cdn.nlark.com/yuque/0/2024/png/25479567/1721013121782-fad1be64-d799-4630-9e21-1bebadede950.png)

## 第二步：给文件夹项目命名（纯英文命名）

**重要提示**：为避免后续编译问题，项目名及整个路径需使用纯英文命名，避免非法字符、中文及空格。

  >  **示例项目名**：`bottleMan`（游戏项目：瓶盖人大乱斗）

![命名文件夹的截图](https://cdn.nlark.com/yuque/0/2024/png/25479567/1721013439974-7f3d5f94-3f93-4f50-815f-e24a79b1ab81.png)


## 第三步：使用VSCode编辑器打开文件夹工作区

1. 点击 **文件(File)** -> **打开文件夹(Open Folder)** -> 选择创建的文件夹。

   ![在VSCode中打开文件夹的截图](https://cdn.nlark.com/yuque/0/2024/png/25479567/1721014506923-39e9ad9e-38a4-451b-a29f-6b26bc8df7f6.png)

2. 导入后的效果：

   ![VSCode中文件夹导入后的效果](https://cdn.nlark.com/yuque/0/2024/png/25479567/1721014511182-c68898ee-ac3d-4c48-aad7-3ab16a3b1b28.png)

## 第四步：新建Arena-Ts项目

在VSCode中，按下 `Shift+Ctrl+P` 或 `F1`（Mac上是 `Shift+Cmd+P`）调出**命令面板**。

- 输入 `arenapro`，选择 **新建Arena项目[Create new Arena Project]** 选项。

  ![命令面板中选择Arena项目的截图](https://cdn.nlark.com/yuque/0/2024/png/25479567/1721718029919-697fd3d1-23f8-44b7-959e-3b9544176a09.png)

  > **注意**：如果在执行命令过程中出现 `Ok to proceed?` 的提示，请按 `y` 键后回车。不要输入其他信息，否则会安装失败。
  > 
  > ![确认安装的截图](https://cdn.nlark.com/yuque/0/2024/png/25479567/1723015967401-df6a74e5-4c6b-4cad-acad-062973c00017.png)

当终端显示安装成功的消息时，项目即已成功创建。

![安装成功的截图](https://cdn.nlark.com/yuque/0/2024/png/25479567/1723017909976-08e363dd-baab-4b1d-8f1d-63f5eb10be85.png)

**警告**：如遇到其他问题，请参考[创建时Arena-Ts报错解决方案](https://www.yuque.com/box3lab/arenapro/taqydolbwx3hbzto)。

此刻，Arena-Ts项目已成功创建。

```plain
myArenaProject
├── dao3.config.json       			--岛项目配置文件
├── package.json				   	--node项目配置文件
├── package-lock.json			 	--node项目包信息文件
├── .gitignore			       		--Git忽略特定信息文件
├── /node_modules/				 	--node项目包文件夹
├── /shares/						--共享脚本文件夹
├── /server/						--服务端脚本
|   ├── tsconfig.json      			--ts配置文件
|   ├── webpack.config.js   		--webpack配置文件
|   ├── /.log/             			--打包构建日志
|   ├── /dist/             			--打包构建文件夹
|   ├── /src/              			--源代码文件夹
|   |   └── App.ts			   	    --程序入口
|   │   └── /Component/    			--组件类文件夹
│   │       ├── Definition.ts       --组件父类
│   │       └── Implement.ts		--组件实现
│   └── /types/					   	--类型提示文件夹
│       ├── GameEntity.d.ts         -- GameEntity类型自定义
│       ├── GamePlayer.d.ts         -- GamePlayer类型自定义
│       └── GameAPI.d.ts            --类型提示
└── /client/						--客户端脚本
    ├── tsconfig.json      			--ts配置文件
    ├── webpack.config.js   		--webpack配置文件
    ├── /.log/             			--打包构建日志
    ├── /dist/             			--打包构建文件夹
    ├── /src/              			--源代码文件夹
    |   └── clientApp.ts   			--程序入口
    └── /types/            			--类型提示文件夹
        └── ClientAPI.d.ts          --类型提示
```


>⚠️以下文件禁止移动/改名，否则可能会出现不可预知的错误：
>
>GameAPI.d.ts
>
>ClientAPI.d.ts
>
>tsconfig.json
>
>package.json
>
>package-lock.json
>
>dao3.config.json
>
>.gitignore


>⚠️重要提示：以下文件严禁修改/移动，因为内置了自动检测更新机制，任何自定义更改都可能导致数据丢失。
>
>请注意，这些文件与Arena脚本编辑器内置的.d.ts文件存在差异。AP插件专为TypeScript语言定制了一份.d.ts文件，提供了更佳的适配性和代码提示功能。
>
>GameAPI.d.ts
>
>ClientAPI.d.ts