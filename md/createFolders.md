# 创建地图代码项目
                                     
在ArenaPro插件的更新后，开发者可以在本地计算机上进行地图代码开发，不再局限于Arena地图代码编辑器。每个项目文件夹可以存放一张或多张扩展地图的全部代码，让开发更加灵活和高效。

## 创建项目文件夹

### 步骤1：新建空文件夹
在你的计算机上选择一个合适的位置，创建一个新的空文件夹作为项目根目录。

![创建空文件夹](https://static.codemao.cn/pickduck/H12jEIMSkg.jpg?hash=FgmqmaG143HM3v51b9Q9sSuOr7Bb)

### 步骤2：文件夹命名规范

**重要提示**：为确保项目编译和运行的稳定性，请遵循以下命名规范：
- 使用纯英文字母、数字和下划线
- 避免使用中文字符
- 不要包含空格和特殊字符
- 建议使用有意义的项目名称

示例命名：
- 游戏项目中文名：`瓶盖人大乱斗`
- 项目文件夹名：`bottleMan`

![项目命名](../image/QQ20241128-212721.png)

## 在VSCode中打开项目

### 步骤1：导入项目文件夹
1. 启动VSCode编辑器
2. 点击菜单栏的`文件(File)` -> `打开文件夹(Open Folder)`
3. 选择刚才创建的项目文件夹

![打开文件夹](../image/屏幕截图20240715113226.webp)

导入成功后，你将看到如下项目结构：

![导入后效果](../image/屏幕截图20240715113501.webp)

## 初始化Arena-Ts项目

### 步骤1：调出命令面板
- Windows/Linux：按下`F1`或`Shift+Ctrl+P`
- macOS：按下`F1`或`Shift+Cmd+P`

### 步骤2：创建新项目
1. 在命令面板中输入`arena-ts`
2. 选择并点击`新建Arena-Ts项目(Create new Arena-Ts Project)`选项

![新建Arena-Ts项目](https://static.codemao.cn/pickduck/SkPv48fryl.gif?hash=FgDghfCfA_uxk8rLObt-tJqSON-j)


**注意事项**：
- 当出现`Ok to proceed?`提示时，输入`y`并按`Enter`确认
- 避免输入其他字符，以防安装失败

![确认继续](../image/QQ20241128-215431.png)

### 步骤3：项目配置
在配置选项中：
1. 选择`神岛地图项目`作为项目类型
2. 根据个人需求选择其他配置项

![选择项目类型](../image/QQ20241128-215102.png)

配置完成后，脚手架将：
1. 创建项目文件结构
2. 安装必要的依赖包
3. 初始化开发环境

当看到以下提示时，表示项目已成功安装：

![项目安装成功](../image/QQ20241128-215225.png)

### 常见问题解决
如果在安装过程中遇到问题，请参考：[NodeJS 部署Arena-Ts问题解决方案](https://docs.box3lab.com/arenapro/bestPractices/nodejsTest.html)

## 项目结构说明
成功创建项目后，你将获得一个完整的Arena-Ts项目结构：

![Arena-Ts项目创建成功](../image/arenats.webp)

想了解更多关于项目结构的信息，请参考：[Arena-Ts地图项目架构](https://docs.box3lab.com/arenapro/dao3Cfg/file.html)

## 验证项目

### 步骤1：构建测试
1. 找到编辑器左下角的`完整构建项目`按钮
2. 点击按钮开始构建

### 步骤2：检查结果
如果构建成功，终端窗口将显示如下信息：

![构建成功](https://static.codemao.cn/pickduck/SJHkrUGS1g.png?hash=FrOQYm5loBnMhOgKBl8poBhC0gUA)

## 开发建议
- 定期保存和构建项目，确保代码正常运行
- 遵循TypeScript开发规范，保持代码整洁
- 合理组织文件结构，便于后期维护
- 善用VSCode的代码提示和自动完成功能
