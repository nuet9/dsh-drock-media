# 安装、升级与排查

## 快速安装

在 DeepSeek Harness 对话中发送这一句。

> 请用 Harness 官方插件管理器安装或升级 https://github.com/nuet9/dsh-drock-media/releases/download/v1.1.0/local-drock-media-1.1.0.tgz ，保留原有设置，加载后检查 drock_media 版本为 1.1.0，不要发起付费生成。

也可以在「插件 → 添加插件」粘贴以下安装包地址。

```text
https://github.com/nuet9/dsh-drock-media/releases/download/v1.1.0/local-drock-media-1.1.0.tgz
```

若 GitHub 下载受限，可从 [发布页](https://github.com/nuet9/dsh-drock-media/releases/tag/v1.1.0) 手动下载 `local-drock-media-1.1.0.tgz`，核对 SHA256SUMS.txt 后，让 Harness 通过 `plugin_manager` 的 `install_bundle` 安装这个 `.tgz` 的本机绝对路径。请使用发行附件，GitHub 自动生成的源码压缩包不含捆绑依赖。

## 环境与升级

- 目标为 DeepSeek Harness `^0.3.0-rc.3` 和 Node.js 22+，推荐使用客户端自带的运行时与包管理器。旧版 Harness 不满足版本要求时先升级应用。安装需要允许官方插件管理操作。
- 已安装 v1.0.0 时，先等当前任务完成，再使用上面同一条指令更新。包名、插件 ID、存储域和旧凭据引用保持一致。原有本机任务不会从发行包恢复到另一台电脑。
- 若管理器报告 `restart-required`，完全退出并重开应用。刷新页面后应看到「生图 / 生视频」，面板里有生图、MJ、视频三组编辑入口。可以让对话只执行 `drock_media get` 核对 `pluginVersion` 为 `1.1.0`。
- 若已安装同名开发链接或提示 `already-installed`，先确认安装来源与版本。不要重复安装多个副本，也不要手动覆盖个人配置。保留旧设置备份再处理来源冲突。

## 换电脑需要重新配置什么

每类 API 分别保存。默认兼容原网关，使用其他服务商时请先更换地址，再填专用 Key。Key 只输入设置面板密码框，不发送到聊天。不要把原机的凭据目录一起打包。旧版图片或 MJ 可能仍使用原网关共享凭据，编辑接口前请等在途任务完成。

模型目录读取成功不等于能生成。使用视频前请核对服务商要求的时长、分辨率和参考图格式。付费生成不会作为安装步骤执行。

## 回退

发生问题时先在插件管理器中停用插件。旧版不识别新保存的第三方接口。回退前保留设置与任务，避免在未经核对的旧地址上继续提交。排查时提供应用版本和已去除密钥、私人路径及提示词的错误摘要。
