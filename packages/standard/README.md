# Trace Insight 无补丁侧栏版

在 DeepSeek Harness 的右侧栏中复盘会话执行过程。通过会话标题栏的 **解读** 按钮开关，拖动左边缘调整宽度。使用 DSH 标准插件接口，不修改 DSH 安装文件，也不需要安装其他侧栏框架。

[English](README.en.md)

## 功能

- **复盘**：按时间查看工具结果、规则发现和模型解读。
- **概览**：汇总执行阶段、工具与问题，并定位对应记录。
- **对比**：比较同一段轨迹的两次模型分析。
- **设置与导出**：配置独立分析模型、保存全局或会话设置，导出分析历史和经过确认的原始轨迹。

规则分析在本机运行，不调用模型。模型分析使用你在 DSH 中配置的 provider；只有手动分析或满足已启用的自动分析条件时才发送模型请求。插件不修改被分析的会话。

自动分析暂停后，可在提示旁点击 **手动重试**，就地确认失败段的模型和用量。补齐较长区间时，预览会显示全部预计用量与批数；确认后按每批调用、输入字符上限自动接续执行。调用失败或手动取消时停止，已完成的分析进度保留。

侧栏顶部的 **启用轨迹分析** 是当前设备所有会话的模型分析总开关，点击即保存，重启后仍有效。关闭后不再发起自动、阶段或手动模型调用，并取消排队中的分析、尝试中止正在运行的请求；已经发送给服务商的请求仍可能计费。历史和免费规则结果可继续查看，模型选择与自动策略保留。重新启用后按原策略继续分析。

DSH 的会话格式升级可能改变事件编号。已有分析记录与当前轨迹格式不同时，插件会阻止分析和证据定位，避免关联到错误事件；当前版本不会自动迁移旧分析引用。已有历史分析的用户应先保留原始记录，并在会话与分析引用均通过迁移验证后再升级 DSH。

## 安装

从 [1.7.1 发布页](https://github.com/Liu-Bot24/dsh-trace-insight/releases/tag/standard-v1.7.1) 下载 `dsh-plugin-trace-insight-1.7.1.tgz` 和 `SHA256SUMS.txt`，核对 SHA-256 后把安装包放在固定目录。请在该目录下执行对应命令，也可填写安装包完整路径。安装后保留该文件。不要使用源码 ZIP 或仓库根目录的旧版安装脚本。

### DSH Web

支持 `0.2.1-rc.2`、`0.2.2-rc.5`、`0.3.0-rc.4`、`0.3.0-rc.5` 和 `0.4.0-rc.1`。通过 DSH Tunnel 连接时，在**运行 DSH Web 的主机**上执行命令，使用与 Web 服务相同的用户和 `DSH_HOME`。

npm 版命令行需要能找到 `pnpm`。Node.js 版本以对应 DSH 的要求为准，上述 0.3 和 0.4 版本均要求 `^24.22.3 || >=26.13.1`。

```shell
dsh plugin --profile web add ./dsh-plugin-trace-insight-1.7.1.tgz
```

安装后重新启动 DSH Web。通过 npx 使用时，可将命令开头的 `dsh` 替换为 `npx --yes --package=@deepseek-ai/dsh@0.4.0-rc.1 dsh`，版本号换成实际运行的版本。

### 官方 Desktop

支持 Windows 版 DeepSeek Harness Desktop `0.3.0-rc.5` 和 `0.4.0-rc.1`。官方桌面端使用 Web 界面，但有独立的 `desktop` 配置。装到 `web` 的插件不会自动在 Desktop 启用。其他第三方桌面封装尚未验证。

先启动一次 Desktop 完成初始化，再完全退出。使用 [Desktop 自带的命令行](https://github.com/deepseek-ai/deepseek-harness/blob/master/apps/desktop/README.md#bundled-command-runtime)安装。npm 版命令行无法管理 Desktop 的插件。

```shell
dsh plugin --profile desktop add ./dsh-plugin-trace-insight-1.7.1.tgz
```

若 `dsh` 指向 npm 版，在安装包所在目录用 PowerShell 执行以下命令。自定义安装目录请相应调整路径。

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add ./dsh-plugin-trace-insight-1.7.1.tgz
```

安装完成后重新打开 Desktop。兼容性验证覆盖了 Desktop 自带的后台宿主和它提供的侧栏页面，使用独立配置，未实测 Electron 原生窗口。

### 检查安装结果

打开会话，点击标题栏的 **解读**。宽窗口下可拖动侧栏边缘，或聚焦边缘后用左右方向键调宽。窄窗口下可按 Esc 收起抽屉。规则分析无需模型，使用模型分析时在 **设置 → 模型与自动策略** 中选择模型并保存。

- **看不到解读按钮**。先核对宿主版本和安装时选择的配置。未支持的版本可能跳过插件，请勿强制绕过版本检查。
- **提示 `cannot get property "webServer" without inject`**。先在对应配置中重新安装完整标准包。DSH 0.2 的 `connection` 需要安装包声明的 `webStartup` 和 `webServer`。检查自定义配置是否覆盖了 `connection.inject`。仍有问题时，请提供 DSH 发行版和版本号、插件版本、安装命令及脱敏后的报错行，不要附带凭据或会话内容。

## 更新与卸载

更新时对新包执行相应的安装命令。卸载时用同一个命令行，只执行与当前配置对应的一条。操作 Desktop 插件前需完全退出应用。

```shell
dsh plugin --profile web remove dsh-plugin-trace-insight
dsh plugin --profile desktop remove dsh-plugin-trace-insight
```

重新启动对应应用。分析历史和设置仍保存在 `<DSH_HOME>/trace-insight`，默认位于用户目录中的 `.dsh/trace-insight`。

## 从旧版切换

本版与旧版使用同一插件名和数据格式，不同时安装为两个插件。标签版可直接更新到本版。

已有补丁侧栏版时，先停止 DSH，用该旧版的卸载程序恢复它管理的 DSH 文件，再安装本版。分析历史和设置会保留。本版的正常安装、停用和卸载均不修改 DSH 安装文件。

## 隐私与使用范围

请使用宿主所有者的会话，通过 Desktop 或 `localhost`、`127.0.0.1` 本地 Web 连接查看分析。外部模型会收到经过裁剪和凭证脱敏的轨迹证据；导出原始轨迹或完整分析包前需要确认。共享导出内容前请检查其中的会话信息。

## 许可证

[MIT](LICENSE)
