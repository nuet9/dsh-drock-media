# Drock Media · DeepSeek Harness 生图与视频插件

在侧栏配置接口，在普通对话中描述要生成的内容。生图、Midjourney 和视频可各自保存多套服务、密钥与默认模型。

## 一句话安装或升级

在兼容的 Harness 普通对话中发送下面这句话，按提示确认插件安装。

> 请用 Harness 官方插件管理器安装或升级 https://github.com/nuet9/dsh-drock-media/releases/download/v1.1.0/local-drock-media-1.1.0.tgz ，保留原有设置，加载后检查 drock_media 版本为 1.1.0，不要发起付费生成。

[下载 v1.1.0 安装包](https://github.com/nuet9/dsh-drock-media/releases/download/v1.1.0/local-drock-media-1.1.0.tgz) · [校验值](https://github.com/nuet9/dsh-drock-media/releases/download/v1.1.0/SHA256SUMS.txt) · [安装与故障排查](INSTALL.md)

需要 DeepSeek Harness `^0.3.0-rc.3`（0.3.0-rc.3 起的 0.3 系列）及兼容的 Node.js 22+ 运行环境。若管理器显示 `restart-required`，请完整退出再打开 Harness。新电脑需填写自己的服务商 Key。

## 第一次使用

1. 在侧栏底部打开「生图 / 生视频」，选择「通用生图 API」「通用 MJ API」或「通用视频 API」。
2. 点「＋ 添加接口」，先填写服务商的 HTTPS API 地址，再在密码框中填 Key。点「识别并获取模型」，确认或手填模型 ID。无目录的服务也可直接填写。
3. 点「保存并设为默认」。在普通对话中描述生成需求，例如“用默认图片接口生成一张横版海报”。只有实际生成会提交付费任务，费用和权限取决于服务商。

## 支持的接口

| 类别 | 支持的协议 | 常用填写方式 |
| --- | --- | --- |
| 生图 | OpenAI Images、Chat Completions、Gemini 原生 | 根地址、`/v1`、`/v1beta` 或完整端点。可选标准 multipart、`image` 数组或 `file_list`。 |
| MJ | Images、Chat Completions、MJ Proxy | 兼容网关填 `/v1`，MJ Proxy 可填 `/mj/submit/imagine`，模型填 `midjourney-v7` 等版本或 `default`。 |
| 视频 | 视频 JSON、OpenAI Videos | `/v1/videos/generations` 配合 `/videos/tasks/{id}` 查询，或填 `/v1/videos` 使用原生 Videos 请求。 |

自动识别依据是接口地址。地址无法区分协议时，可用「高级选项」明确选择。读取模型目录只验证可达性，无法保证模型有生成权限。自定义签名、非标准请求和轮询路径需要另行适配。

## 任务和数据

- 保持原聊天模型。未指定接口时按类别使用默认配置，指定接口则使用对应的已存 ID。失败不会切换到其他服务商。
- 生成进度与预览出现在对话中。结果保存到当前会话工作区 `media-outputs`，另有 Harness 附件副本。关闭 Harness 期间暂停后台查询，临时下载链接可能过期。
- 同一任务续查使用原 `requestId`。若提交结果未知，先查服务商记录，不要重复提交。已配置 Banana 3 时可使用 1 至 6 个方向的并行图片请求，每个方向独立计费。
- 请只使用信任的网关。提示词和参考素材将发送到选定服务。凭据由 Harness 管理，更改地址需重新输入 Key。安装包不含作者凭据、历史任务或生成文件。

## 开发与许可

仓库保留 `@local/drock-media` 包名与公开版 `drock-media` 插件 ID。运行 `pnpm install --frozen-lockfile --ignore-scripts` 后执行 `node --test *.test.mjs`。发行包捆绑 zod 4.4.3，无安装脚本。

[MIT 许可证](LICENSE)
